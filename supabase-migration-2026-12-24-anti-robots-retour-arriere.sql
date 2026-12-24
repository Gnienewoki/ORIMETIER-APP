-- ============================================================
-- ORIMETIER — Anti-robots : RETOUR ARRIÈRE (seulement en cas de problème après le fichier A).
-- Remet les 5 fonctions d'origine (les *_core) à leur nom et supprime les enveloppes, les outils
-- et le journal. Tout ou rien.
-- ============================================================
begin;

do $garde$
begin
  if to_regprocedure('public.admin_session_open_core(text,text)') is null then
    raise exception 'admin_session_open_core introuvable : le fichier A n''a pas été appliqué. Rien n''a été changé.';
  end if;
end;
$garde$;

drop function public.admin_session_open(text, text);
drop function public.inspecteur_session_open(text, text);
drop function public.etablissement_session_open(text, text);
drop function public.inspecteur_register(text, text, text, text, text, text, text, text, text);
drop function public.etablissement_register(text, text, text, text, text, text, text, text, text, text, text, jsonb, jsonb, text, text, text, text, text, text, text, text);

alter function public.admin_session_open_core(text, text) rename to admin_session_open;
alter function public.inspecteur_session_open_core(text, text) rename to inspecteur_session_open;
alter function public.etablissement_session_open_core(text, text) rename to etablissement_session_open;
alter function public.inspecteur_register_core(text, text, text, text, text, text, text, text, text) rename to inspecteur_register;
alter function public.etablissement_register_core(text, text, text, text, text, text, text, text, text, text, text, jsonb, jsonb, text, text, text, text, text, text, text, text) rename to etablissement_register;

grant execute on function public.admin_session_open(text, text) to anon, authenticated;
grant execute on function public.inspecteur_session_open(text, text) to anon, authenticated;
grant execute on function public.etablissement_session_open(text, text) to anon, authenticated;
grant execute on function public.inspecteur_register(text, text, text, text, text, text, text, text, text) to anon, authenticated;
grant execute on function public.etablissement_register(text, text, text, text, text, text, text, text, text, text, text, jsonb, jsonb, text, text, text, text, text, text, text, text) to anon, authenticated;

drop function public._anti_robots_connexion_avant(text, text);
drop function public._anti_robots_connexion_apres(text, text, boolean);
drop function public._anti_robots_inscription_avant();
drop function public._anti_robots_inscription_apres(text);
drop function public._anti_robots_message(integer, text);
drop function public._anti_robots_attente(timestamptz[], integer, interval);
drop function public._anti_robots_hash(text);
drop function public._anti_robots_ip();
drop table public.anti_robots_essais;

notify pgrst, 'reload schema';
commit;
-- Les anciennes versions éventuellement fermées par A (autres signatures) restent fermées.
