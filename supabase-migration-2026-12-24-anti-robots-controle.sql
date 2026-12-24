-- ============================================================
-- ORIMETIER — Anti-robots : CONTRÔLE (LECTURE SEULE), à lancer APRÈS le fichier A.
--
-- Attendu juste après A :
--   tout_ok = true
--   lignes_journal = 0 (puis augmente à chaque connexion / inscription)
--
-- À relancer après un essai de connexion sur le site : la colonne sources_24h doit montrer
-- « cf » ou « xff ». Si elle ne montre que « aucune », l'adresse internet n'arrive pas à la base :
-- seules les limites par compte marchent (le signaler).
-- ============================================================

with c as (
select
  (select bool_and(
      to_regprocedure(s) is not null
      and (select p.prosecdef from pg_proc p where p.oid = to_regprocedure(s))
      and has_function_privilege('anon', to_regprocedure(s), 'EXECUTE'))
   from unnest(array[
     'public.admin_session_open(text,text)',
     'public.inspecteur_session_open(text,text)',
     'public.etablissement_session_open(text,text)',
     'public.inspecteur_register(text,text,text,text,text,text,text,text,text)',
     'public.etablissement_register(text,text,text,text,text,text,text,text,text,text,text,jsonb,jsonb,text,text,text,text,text,text,text,text)'
   ]) as s)                                                                                         as enveloppes_ok,
  (select bool_and(to_regprocedure(s) is not null and not has_function_privilege('anon', to_regprocedure(s), 'EXECUTE'))
   from unnest(array[
     'public.admin_session_open_core(text,text)',
     'public.inspecteur_session_open_core(text,text)',
     'public.etablissement_session_open_core(text,text)',
     'public.inspecteur_register_core(text,text,text,text,text,text,text,text,text)',
     'public.etablissement_register_core(text,text,text,text,text,text,text,text,text,text,text,jsonb,jsonb,text,text,text,text,text,text,text,text)'
   ]) as s)                                                                                         as core_fermees_ok,
  (select c.relrowsecurity and not has_table_privilege('anon', c.oid, 'SELECT')
          and not has_table_privilege('anon', c.oid, 'INSERT')
   from pg_class c where c.oid = 'public.anti_robots_essais'::regclass)                            as journal_ferme_ok,
  (select bool_and(not has_function_privilege('anon', p.oid, 'EXECUTE'))
   from pg_proc p join pg_namespace n on n.oid = p.pronamespace
   where n.nspname = 'public' and p.proname like '\_anti\_robots\_%')                               as outils_fermes_ok,
  (select count(*) from public.anti_robots_essais)                                                  as lignes_journal,
  (select string_agg(source_ip || ' : ' || nb, ', ' order by source_ip)
   from (select source_ip, count(*) nb from public.anti_robots_essais
         where created_at > now() - interval '24 hours' group by source_ip) t)                     as sources_24h,
  (select count(*) = 0 from pg_proc p join pg_namespace n on n.oid = p.pronamespace
   where n.nspname = 'public'
     and p.proname in ('admin_session_open', 'inspecteur_session_open', 'etablissement_session_open',
                       'inspecteur_register', 'etablissement_register')
     and has_function_privilege('anon', p.oid, 'EXECUTE')
     and p.oid not in (
       to_regprocedure('public.admin_session_open(text,text)'),
       to_regprocedure('public.inspecteur_session_open(text,text)'),
       to_regprocedure('public.etablissement_session_open(text,text)'),
       to_regprocedure('public.inspecteur_register(text,text,text,text,text,text,text,text,text)'),
       to_regprocedure('public.etablissement_register(text,text,text,text,text,text,text,text,text,text,text,jsonb,jsonb,text,text,text,text,text,text,text,text)')))
                                                                                                    as anciennes_fermees_ok
)
select (enveloppes_ok and core_fermees_ok and journal_ferme_ok and outils_fermes_ok and anciennes_fermees_ok) as tout_ok, *
from c;
