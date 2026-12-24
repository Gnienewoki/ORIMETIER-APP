-- ============================================================
-- ORIMETIER — Anti-robots : FICHIER 0, TEST À BLANC (LECTURE SEULE).
--
-- UNE seule requête, aucune écriture. À lancer AVANT le fichier A.
-- Coller le résultat (une ligne) dans la conversation avant de lancer A.
--
-- Attendu :
--   pret_pour_A = true
--   les 5 colonnes *_ok = true (fonction présente avec la bonne signature et le bon retour)
--   deja_installe = false
--   autres_versions = vide (sinon : ces anciennes versions seront rendues inaccessibles au site par A)
--   insert_direct_* = false (sinon un robot peut écrire directement dans la table : à traiter à part)
-- ============================================================

with attendu(nom, sig, retour) as (
  values
    ('admin_session_open', 'public.admin_session_open(text,text)', 'jsonb'),
    ('inspecteur_session_open', 'public.inspecteur_session_open(text,text)', 'jsonb'),
    ('etablissement_session_open', 'public.etablissement_session_open(text,text)', 'jsonb'),
    ('inspecteur_register', 'public.inspecteur_register(text,text,text,text,text,text,text,text,text)', 'jsonb'),
    ('etablissement_register', 'public.etablissement_register(text,text,text,text,text,text,text,text,text,text,text,jsonb,jsonb,text,text,text,text,text,text,text,text)', 'boolean')
),
verif as (
  select a.nom, to_regprocedure(a.sig) is not null
         and pg_get_function_result(to_regprocedure(a.sig)) = a.retour as ok
  from attendu a
),
etat as (
  select
    (select ok from verif where nom = 'admin_session_open')         as admin_session_open_ok,
    (select ok from verif where nom = 'inspecteur_session_open')    as inspecteur_session_open_ok,
    (select ok from verif where nom = 'etablissement_session_open') as etablissement_session_open_ok,
    (select ok from verif where nom = 'inspecteur_register')        as inspecteur_register_ok,
    (select ok from verif where nom = 'etablissement_register')     as etablissement_register_ok,
    (to_regclass('public.anti_robots_essais') is not null
      or exists (select 1 from pg_proc p join pg_namespace n on n.oid = p.pronamespace
                 where n.nspname = 'public' and p.proname like '%\_core'
                   and p.proname in ('admin_session_open_core', 'inspecteur_session_open_core', 'etablissement_session_open_core',
                                     'inspecteur_register_core', 'etablissement_register_core')))  as deja_installe,
    to_regprocedure('extensions.digest(text,text)') is not null                                   as digest_ok,
    (select string_agg(p.oid::regprocedure::text, E'\n')
       from pg_proc p join pg_namespace n on n.oid = p.pronamespace
       where n.nspname = 'public'
         and p.proname in (select nom from attendu)
         and p.oid not in (select to_regprocedure(sig) from attendu where to_regprocedure(sig) is not null)) as autres_versions,
    has_any_column_privilege('anon', 'public.inspecteurs', 'INSERT')                                 as insert_direct_inspecteurs,
    has_any_column_privilege('anon', 'public.etablissements', 'INSERT')                              as insert_direct_etablissements,
    has_any_column_privilege('anon', 'public.demandes_inscription_etablissements', 'INSERT')          as insert_direct_demandes
)
select
  (admin_session_open_ok and inspecteur_session_open_ok and etablissement_session_open_ok
   and inspecteur_register_ok and etablissement_register_ok and digest_ok and not deja_installe) as pret_pour_A,
  *
from etat;
