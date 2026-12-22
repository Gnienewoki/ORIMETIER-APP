-- ============================================================
-- ORIMETIER — RETOUR ARRIÈRE de l'ajout ESAS + renommage EPGE (à ne lancer qu'en cas de besoin).
-- Supprime l'ESAS et sa filière, redonne à cpge-inphb son nom de l'import du 18/08/2026, et recolle l'ordre.
-- Fichier à lancer EN ENTIER, sans rien sélectionner.
-- ============================================================
DO $retour$
declare v_ord integer; v_n integer;
begin
  select ordre into v_ord from public.grandes_ecoles where id = 'esas';
  if v_ord is null then raise exception 'GARDE : l''ESAS n''est pas dans grandes_ecoles : rien n''est modifié.'; end if;

  delete from public.grande_ecole_filieres where grande_ecole_id = 'esas';
  delete from public.grandes_ecoles where id = 'esas';
  get diagnostics v_n = row_count;
  if v_n <> 1 then raise exception 'ÉCHEC : % école(s) supprimée(s) au lieu de 1 : tout est annulé.', v_n; end if;
  update public.grandes_ecoles set ordre = ordre - 1 where ordre > v_ord;

  update public.grandes_ecoles
     set nom = 'CPGE — Classes Préparatoires aux Grandes Écoles (INP-HB)'
   where id = 'cpge-inphb' and nom = 'EPGE — École Préparatoire aux Grandes Écoles (ex-CPGE)';

  raise notice 'Retour arrière terminé : ESAS retirée, CPGE remise sous son ancien nom.';
end;
$retour$;
