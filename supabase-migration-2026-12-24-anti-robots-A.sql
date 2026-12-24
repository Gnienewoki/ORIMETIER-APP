-- ============================================================
-- ORIMETIER — Anti-robots : FICHIER A (installation).
--
-- À lancer APRÈS le test à blanc (fichier 0), une seule fois, dans le SQL Editor.
-- Tout ou rien : à la moindre erreur, rien n'est changé.
--
-- Ce que fait ce fichier :
--   1) Crée la table anti_robots_essais (journal des essais : JAMAIS de mot de passe ;
--      l'e-mail / le téléphone et l'adresse internet ne sont gardés que hachés ; lignes
--      effacées après 2 jours). RLS activée, aucun accès direct pour anon / authenticated.
--   2) Renomme les 5 fonctions publiques actuelles en *_core (logique inchangée, plus
--      appelables depuis le site) :
--        admin_session_open, inspecteur_session_open, etablissement_session_open,
--        inspecteur_register, etablissement_register.
--   3) Recrée ces 5 fonctions, mêmes noms et mêmes paramètres, en « enveloppe » : elles
--      comptent les essais puis appellent *_core.
--   4) Retire le droit d'appel aux anciennes versions (autres signatures) de ces 5 noms,
--      s'il en reste, pour qu'un robot ne passe pas par elles.
--
-- Limites :
--   Connexion (admin, inspecteur, établissement), seuls les mots de passe faux comptent :
--     - 5 échecs en 15 min sur un même compte depuis une même connexion internet
--       (remis à zéro par une connexion réussie) -> pause de 15 min ;
--     - 20 échecs en 15 min depuis une même connexion, tous comptes confondus -> pause 15 min ;
--     - filet par compte, quelle que soit la connexion : 30 échecs en 1 h -> pause jusqu'à
--       ce que l'heure soit passée.
--   Demandes d'inscription (établissement + inspecteur ensemble), seules les demandes
--   enregistrées comptent : 3 par heure et 10 par 24 h depuis une même connexion internet.
--
--   Si l'adresse internet n'est pas transmise à la base (source « aucune » dans le contrôle),
--   seules les limites par compte s'appliquent, pour ne jamais bloquer tout le monde ensemble.
--
-- Réponses quand c'est bloqué :
--   *_session_open      -> {bloque:true, reessayer_dans_s, message}
--   inspecteur_register -> {ok:false, erreur:'TROP_DE_DEMANDES', reessayer_dans_s, message}
--   etablissement_register -> erreur 'TROP_DE_DEMANDES: …' (comme le DOUBLON existant)
--
-- Retour arrière : fichier supabase-migration-2026-12-24-anti-robots-retour-arriere.sql
-- ============================================================

begin;

-- ------------------------------------------------------------
-- 0) Garde-fous : le fichier ne s'applique qu'à l'état attendu
-- ------------------------------------------------------------
do $garde$
declare
  v_sig text;
begin
  foreach v_sig in array array[
    'public.admin_session_open(text,text)',
    'public.inspecteur_session_open(text,text)',
    'public.etablissement_session_open(text,text)',
    'public.inspecteur_register(text,text,text,text,text,text,text,text,text)',
    'public.etablissement_register(text,text,text,text,text,text,text,text,text,text,text,jsonb,jsonb,text,text,text,text,text,text,text,text)'
  ] loop
    if to_regprocedure(v_sig) is null then
      raise exception 'Fonction attendue introuvable : %. Rien n''a été changé. Envoie le résultat du test à blanc.', v_sig;
    end if;
  end loop;

  if exists (select 1 from pg_proc p join pg_namespace n on n.oid = p.pronamespace
             where n.nspname = 'public' and p.proname in ('admin_session_open_core', 'inspecteur_session_open_core',
               'etablissement_session_open_core', 'inspecteur_register_core', 'etablissement_register_core')) then
    raise exception 'Une fonction *_core existe déjà : ce fichier a sans doute déjà été lancé. Rien n''a été changé.';
  end if;

  if to_regclass('public.anti_robots_essais') is not null then
    raise exception 'La table anti_robots_essais existe déjà : ce fichier a sans doute déjà été lancé. Rien n''a été changé.';
  end if;

  if to_regprocedure('extensions.digest(text,text)') is null then
    raise exception 'extensions.digest (pgcrypto) introuvable. Rien n''a été changé.';
  end if;

  -- Retours attendus (ceux que le site sait lire)
  if pg_get_function_result('public.admin_session_open(text,text)'::regprocedure) <> 'jsonb'
     or pg_get_function_result('public.inspecteur_session_open(text,text)'::regprocedure) <> 'jsonb'
     or pg_get_function_result('public.etablissement_session_open(text,text)'::regprocedure) <> 'jsonb'
     or pg_get_function_result('public.inspecteur_register(text,text,text,text,text,text,text,text,text)'::regprocedure) <> 'jsonb'
     or pg_get_function_result('public.etablissement_register(text,text,text,text,text,text,text,text,text,text,text,jsonb,jsonb,text,text,text,text,text,text,text,text)'::regprocedure) <> 'boolean' then
    raise exception 'Type de retour inattendu sur une des 5 fonctions. Rien n''a été changé. Envoie le résultat du test à blanc.';
  end if;
end;
$garde$;

-- ------------------------------------------------------------
-- 1) Journal des essais
-- ------------------------------------------------------------
create table public.anti_robots_essais (
  id bigint generated always as identity primary key,
  genre text not null check (genre in ('connexion_echec', 'connexion_succes', 'inscription')),
  role text not null,
  ident_hash text,
  ip_hash text,
  source_ip text not null,
  created_at timestamptz not null default now()
);
create index anti_robots_essais_ip_idx on public.anti_robots_essais (ip_hash, genre, created_at);
create index anti_robots_essais_ident_idx on public.anti_robots_essais (role, ident_hash, genre, created_at);
create index anti_robots_essais_date_idx on public.anti_robots_essais (created_at);
comment on table public.anti_robots_essais is 'Anti-robots : essais de connexion et demandes d''inscription. Jamais de mot de passe ; identifiant et adresse internet hachés ; effacé après 2 jours. Accès uniquement via fonctions SECURITY DEFINER.';
alter table public.anti_robots_essais enable row level security;
revoke all on table public.anti_robots_essais from public, anon, authenticated;

-- ------------------------------------------------------------
-- 2) Outils internes (jamais appelables depuis le site)
-- ------------------------------------------------------------
-- Adresse internet de l'appelant, lue dans les en-têtes transmis par l'API.
-- source : 'cf' (Cloudflare, fiable), 'xff' (x-forwarded-for), 'reel' (x-real-ip) ou 'aucune'.
create function public._anti_robots_ip(out ip text, out source text)
 language plpgsql
 stable
 security definer
 set search_path to 'public'
as $f$
declare
  h json;
begin
  begin
    h := nullif(current_setting('request.headers', true), '')::json;
  exception when others then
    h := null;
  end;
  ip := nullif(trim(h->>'cf-connecting-ip'), '');
  if ip is not null then source := 'cf'; return; end if;
  ip := nullif(trim(split_part(coalesce(h->>'x-forwarded-for', ''), ',', 1)), '');
  if ip is not null then source := 'xff'; return; end if;
  ip := nullif(trim(h->>'x-real-ip'), '');
  if ip is not null then source := 'reel'; return; end if;
  ip := null; source := 'aucune';
end;
$f$;

create function public._anti_robots_hash(p_valeur text)
 returns text
 language sql
 immutable
 set search_path to 'public'
as $f$
  select case when p_valeur is null then null
              else encode(extensions.digest('orimetier-anti-robots:' || p_valeur, 'sha256'), 'hex') end
$f$;

-- Attente (en secondes) si on a déjà n événements dans la fenêtre : jusqu'à ce que le n-ième
-- plus récent sorte de la fenêtre. 0 = pas bloqué.
create function public._anti_robots_attente(p_dates timestamptz[], p_max integer, p_fenetre interval)
 returns integer
 language sql
 stable
as $f$
  select case when coalesce(array_length(p_dates, 1), 0) < p_max then 0
              else greatest(1, ceil(extract(epoch from (p_dates[p_max] + p_fenetre - now())))::integer) end
$f$;

create function public._anti_robots_message(p_attente_s integer, p_texte text)
 returns text
 language sql
 immutable
as $f$
  select p_texte || ' Nouvel essai possible dans ' || greatest(1, ceil(p_attente_s / 60.0))::integer || ' minute(s).'
$f$;

-- Avant une connexion : null si autorisé, sinon {bloque:true, reessayer_dans_s, message}.
create function public._anti_robots_connexion_avant(p_role text, p_ident text)
 returns jsonb
 language plpgsql
 volatile
 security definer
 set search_path to 'public'
as $f$
declare
  v_ip text; v_source text;
  v_ident_h text := _anti_robots_hash(p_role || ':' || lower(trim(coalesce(p_ident, ''))));
  v_ip_h text;
  v_dernier_succes bigint;
  v_attente integer := 0;
begin
  select ip, source into v_ip, v_source from _anti_robots_ip();
  v_ip_h := _anti_robots_hash(v_ip);

  -- Les essais sur un même compte passent l'un après l'autre (pas de rafale simultanée).
  perform pg_advisory_xact_lock(hashtext('anti-robots:' || v_ident_h));

  -- Filet par compte (toutes connexions) : 30 échecs en 1 h.
  v_attente := greatest(v_attente, _anti_robots_attente(array(
    select e.created_at from anti_robots_essais e
    where e.role = p_role and e.ident_hash = v_ident_h and e.genre = 'connexion_echec'
      and e.created_at > now() - interval '1 hour'
    order by e.created_at desc limit 30), 30, interval '1 hour'));

  if v_ip_h is not null then
    -- Compte + connexion : 5 échecs en 15 min depuis la dernière connexion réussie.
    select max(e.id) into v_dernier_succes from anti_robots_essais e
    where e.role = p_role and e.ident_hash = v_ident_h and e.ip_hash = v_ip_h and e.genre = 'connexion_succes'
      and e.created_at > now() - interval '15 minutes';
    v_attente := greatest(v_attente, _anti_robots_attente(array(
      select e.created_at from anti_robots_essais e
      where e.role = p_role and e.ident_hash = v_ident_h and e.ip_hash = v_ip_h and e.genre = 'connexion_echec'
        and e.created_at > now() - interval '15 minutes' and e.id > coalesce(v_dernier_succes, 0)
      order by e.created_at desc limit 5), 5, interval '15 minutes'));

    -- Connexion internet, tous comptes : 20 échecs en 15 min.
    v_attente := greatest(v_attente, _anti_robots_attente(array(
      select e.created_at from anti_robots_essais e
      where e.ip_hash = v_ip_h and e.genre = 'connexion_echec'
        and e.created_at > now() - interval '15 minutes'
      order by e.created_at desc limit 20), 20, interval '15 minutes'));
  end if;

  if v_attente > 0 then
    return jsonb_build_object('bloque', true, 'reessayer_dans_s', v_attente,
      'message', _anti_robots_message(v_attente, 'Trop d''essais de connexion.'));
  end if;
  return null;
end;
$f$;

-- Après une connexion : journalise l'échec ou la réussite (identifiant et adresse hachés).
create function public._anti_robots_connexion_apres(p_role text, p_ident text, p_reussi boolean)
 returns void
 language plpgsql
 volatile
 security definer
 set search_path to 'public'
as $f$
declare
  v_ip text; v_source text;
begin
  select ip, source into v_ip, v_source from _anti_robots_ip();
  insert into anti_robots_essais(genre, role, ident_hash, ip_hash, source_ip)
  values (case when p_reussi then 'connexion_succes' else 'connexion_echec' end, p_role,
          _anti_robots_hash(p_role || ':' || lower(trim(coalesce(p_ident, '')))), _anti_robots_hash(v_ip), v_source);
  delete from anti_robots_essais e where e.created_at < now() - interval '2 days';
end;
$f$;

-- Avant une demande d'inscription : attente en secondes (0 = autorisé).
create function public._anti_robots_inscription_avant()
 returns integer
 language plpgsql
 volatile
 security definer
 set search_path to 'public'
as $f$
declare
  v_ip text; v_source text; v_ip_h text;
begin
  select ip, source into v_ip, v_source from _anti_robots_ip();
  v_ip_h := _anti_robots_hash(v_ip);
  if v_ip_h is null then return 0; end if;
  perform pg_advisory_xact_lock(hashtext('anti-robots-inscription:' || v_ip_h));
  return greatest(
    _anti_robots_attente(array(
      select e.created_at from anti_robots_essais e
      where e.ip_hash = v_ip_h and e.genre = 'inscription' and e.created_at > now() - interval '1 hour'
      order by e.created_at desc limit 3), 3, interval '1 hour'),
    _anti_robots_attente(array(
      select e.created_at from anti_robots_essais e
      where e.ip_hash = v_ip_h and e.genre = 'inscription' and e.created_at > now() - interval '24 hours'
      order by e.created_at desc limit 10), 10, interval '24 hours'));
end;
$f$;

create function public._anti_robots_inscription_apres(p_role text)
 returns void
 language plpgsql
 volatile
 security definer
 set search_path to 'public'
as $f$
declare
  v_ip text; v_source text;
begin
  select ip, source into v_ip, v_source from _anti_robots_ip();
  insert into anti_robots_essais(genre, role, ident_hash, ip_hash, source_ip)
  values ('inscription', p_role, null, _anti_robots_hash(v_ip), v_source);
  delete from anti_robots_essais e where e.created_at < now() - interval '2 days';
end;
$f$;

revoke all on function public._anti_robots_ip() from public, anon, authenticated;
revoke all on function public._anti_robots_hash(text) from public, anon, authenticated;
revoke all on function public._anti_robots_attente(timestamptz[], integer, interval) from public, anon, authenticated;
revoke all on function public._anti_robots_message(integer, text) from public, anon, authenticated;
revoke all on function public._anti_robots_connexion_avant(text, text) from public, anon, authenticated;
revoke all on function public._anti_robots_connexion_apres(text, text, boolean) from public, anon, authenticated;
revoke all on function public._anti_robots_inscription_avant() from public, anon, authenticated;
revoke all on function public._anti_robots_inscription_apres(text) from public, anon, authenticated;

-- ------------------------------------------------------------
-- 3) Les 5 fonctions actuelles deviennent *_core (logique inchangée, plus appelables du site)
-- ------------------------------------------------------------
alter function public.admin_session_open(text, text) rename to admin_session_open_core;
alter function public.inspecteur_session_open(text, text) rename to inspecteur_session_open_core;
alter function public.etablissement_session_open(text, text) rename to etablissement_session_open_core;
alter function public.inspecteur_register(text, text, text, text, text, text, text, text, text) rename to inspecteur_register_core;
alter function public.etablissement_register(text, text, text, text, text, text, text, text, text, text, text, jsonb, jsonb, text, text, text, text, text, text, text, text) rename to etablissement_register_core;

revoke all on function public.admin_session_open_core(text, text) from public, anon, authenticated;
revoke all on function public.inspecteur_session_open_core(text, text) from public, anon, authenticated;
revoke all on function public.etablissement_session_open_core(text, text) from public, anon, authenticated;
revoke all on function public.inspecteur_register_core(text, text, text, text, text, text, text, text, text) from public, anon, authenticated;
revoke all on function public.etablissement_register_core(text, text, text, text, text, text, text, text, text, text, text, jsonb, jsonb, text, text, text, text, text, text, text, text) from public, anon, authenticated;

-- ------------------------------------------------------------
-- 4) Anciennes versions restantes de ces 5 noms : plus appelables depuis le site
-- ------------------------------------------------------------
do $anciennes$
declare
  r record;
begin
  for r in
    select p.oid::regprocedure as sig from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public'
      and p.proname in ('admin_session_open', 'inspecteur_session_open', 'etablissement_session_open',
                        'inspecteur_register', 'etablissement_register')
  loop
    execute format('revoke all on function %s from public, anon, authenticated', r.sig);
    raise notice 'Ancienne version rendue inaccessible au site : %', r.sig;
  end loop;
end;
$anciennes$;

-- ------------------------------------------------------------
-- 5) Les enveloppes : mêmes noms, mêmes paramètres
-- ------------------------------------------------------------
create function public.admin_session_open(p_email text, p_password text)
 returns jsonb
 language plpgsql
 security definer
 set search_path to 'public'
as $f$
declare
  v_bloque jsonb; v_res jsonb;
begin
  if coalesce(trim(p_email), '') = '' or coalesce(p_password, '') = '' then
    return admin_session_open_core(p_email, p_password);
  end if;
  v_bloque := _anti_robots_connexion_avant('admin', p_email);
  if v_bloque is not null then return v_bloque; end if;
  v_res := admin_session_open_core(p_email, p_password);
  perform _anti_robots_connexion_apres('admin', p_email, v_res is not null);
  return v_res;
end;
$f$;

create function public.inspecteur_session_open(p_tel text, p_password text)
 returns jsonb
 language plpgsql
 security definer
 set search_path to 'public'
as $f$
declare
  v_bloque jsonb; v_res jsonb;
begin
  if coalesce(trim(p_tel), '') = '' or coalesce(p_password, '') = '' then
    return inspecteur_session_open_core(p_tel, p_password);
  end if;
  v_bloque := _anti_robots_connexion_avant('inspecteur', p_tel);
  if v_bloque is not null then return v_bloque; end if;
  v_res := inspecteur_session_open_core(p_tel, p_password);
  perform _anti_robots_connexion_apres('inspecteur', p_tel, v_res is not null);
  return v_res;
end;
$f$;

create function public.etablissement_session_open(p_email text, p_password text)
 returns jsonb
 language plpgsql
 security definer
 set search_path to 'public'
as $f$
declare
  v_bloque jsonb; v_res jsonb;
begin
  if coalesce(trim(p_email), '') = '' or coalesce(p_password, '') = '' then
    return etablissement_session_open_core(p_email, p_password);
  end if;
  v_bloque := _anti_robots_connexion_avant('etablissement', p_email);
  if v_bloque is not null then return v_bloque; end if;
  v_res := etablissement_session_open_core(p_email, p_password);
  perform _anti_robots_connexion_apres('etablissement', p_email, v_res is not null);
  return v_res;
end;
$f$;

create function public.inspecteur_register(p_id text, p_nom text, p_prenoms text, p_fonction text, p_cio text, p_tel text, p_email text, p_password text, p_date_inscription text)
 returns jsonb
 language plpgsql
 security definer
 set search_path to 'public'
as $f$
declare
  v_attente integer; v_res jsonb;
begin
  v_attente := _anti_robots_inscription_avant();
  if v_attente > 0 then
    return jsonb_build_object('ok', false, 'erreur', 'TROP_DE_DEMANDES', 'reessayer_dans_s', v_attente,
      'message', _anti_robots_message(v_attente, 'Trop de demandes d''inscription depuis cette connexion internet.'));
  end if;
  v_res := inspecteur_register_core(p_id, p_nom, p_prenoms, p_fonction, p_cio, p_tel, p_email, p_password, p_date_inscription);
  if coalesce((v_res->>'ok')::boolean, false) then
    perform _anti_robots_inscription_apres('inspecteur');
  end if;
  return v_res;
end;
$f$;

create function public.etablissement_register(p_id text, p_nom text, p_region text, p_ville text, p_quartier text, p_type text, p_responsable text, p_tel text, p_email text, p_password text, p_date_inscription text, p_filieres_proposees jsonb, p_photos jsonb default '[]'::jsonb, p_categorie text default null::text, p_sous_categorie text default null::text, p_secteur text default null::text, p_tel2 text default null::text, p_tel3 text default null::text, p_site_web text default null::text, p_contact_tel text default null::text, p_logo_url text default null::text)
 returns boolean
 language plpgsql
 security definer
 set search_path to 'public'
as $f$
declare
  v_attente integer; v_res boolean;
begin
  v_attente := _anti_robots_inscription_avant();
  if v_attente > 0 then
    raise exception '%', 'TROP_DE_DEMANDES: ' || _anti_robots_message(v_attente, 'Trop de demandes d''inscription depuis cette connexion internet.');
  end if;
  v_res := etablissement_register_core(p_id, p_nom, p_region, p_ville, p_quartier, p_type, p_responsable, p_tel, p_email, p_password,
    p_date_inscription, p_filieres_proposees, p_photos, p_categorie, p_sous_categorie, p_secteur, p_tel2, p_tel3, p_site_web, p_contact_tel, p_logo_url);
  if coalesce(v_res, false) then
    perform _anti_robots_inscription_apres('etablissement');
  end if;
  return v_res;
end;
$f$;

revoke all on function public.admin_session_open(text, text) from public;
grant execute on function public.admin_session_open(text, text) to anon, authenticated;
revoke all on function public.inspecteur_session_open(text, text) from public;
grant execute on function public.inspecteur_session_open(text, text) to anon, authenticated;
revoke all on function public.etablissement_session_open(text, text) from public;
grant execute on function public.etablissement_session_open(text, text) to anon, authenticated;
revoke all on function public.inspecteur_register(text, text, text, text, text, text, text, text, text) from public;
grant execute on function public.inspecteur_register(text, text, text, text, text, text, text, text, text) to anon, authenticated;
revoke all on function public.etablissement_register(text, text, text, text, text, text, text, text, text, text, text, jsonb, jsonb, text, text, text, text, text, text, text, text) from public;
grant execute on function public.etablissement_register(text, text, text, text, text, text, text, text, text, text, text, jsonb, jsonb, text, text, text, text, text, text, text, text) to anon, authenticated;

comment on function public.admin_session_open(text, text) is 'Anti-robots (24/12/2026) : compte les essais puis appelle admin_session_open_core.';
comment on function public.inspecteur_session_open(text, text) is 'Anti-robots (24/12/2026) : compte les essais puis appelle inspecteur_session_open_core.';
comment on function public.etablissement_session_open(text, text) is 'Anti-robots (24/12/2026) : compte les essais puis appelle etablissement_session_open_core.';
comment on function public.inspecteur_register(text, text, text, text, text, text, text, text, text) is 'Anti-robots (24/12/2026) : 3 demandes/h et 10/24 h par connexion, puis inspecteur_register_core.';
comment on function public.etablissement_register(text, text, text, text, text, text, text, text, text, text, text, jsonb, jsonb, text, text, text, text, text, text, text, text) is 'Anti-robots (24/12/2026) : 3 demandes/h et 10/24 h par connexion, puis etablissement_register_core.';

-- L'API relit la liste des fonctions.
notify pgrst, 'reload schema';

commit;

-- Résultat attendu : « Success. No rows returned ». Lance ensuite le contrôle (fichier controle).
