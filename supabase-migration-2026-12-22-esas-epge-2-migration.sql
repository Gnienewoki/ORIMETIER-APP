-- ============================================================
-- ORIMETIER — Grandes écoles publiques : ajout de l'ESAS + CPGE renommée EPGE : ÉTAPE 2 = MIGRATION RÉELLE
-- 1) Ajoute l'ESAS (École Supérieure de l'Aéronautique et du Spatial, INP-HB, créée par décret n°2023-615
--    du 15 juin 2023) dans grandes_ecoles, juste après l'ESA, avec sa filière du concours bac :
--    Techniciens Supérieurs en Aéronautique (TSAERO), bac C, D, E, F1, F2, F3, 24 ans max au 31/12.
-- 2) Renomme la CPGE de l'INP-HB en EPGE (École Préparatoire aux Grandes Écoles), nom officiel sur
--    inphb.edu.ci/nos-ecoles. L'id cpge-inphb et ses filières ne changent pas.
-- Sources : inphb.edu.ci/nos-ecoles/esas, inphb.edu.ci/nos-ecoles/epge, fiche d'information concours BAC/BT INP-HB.
-- GARDES (arrêt, rien n'est modifié) : ESAS déjà présente ; ESA ou cpge-inphb introuvables ; nom actuel de
-- cpge-inphb différent de celui de l'import du 18/08/2026.
-- Retour arrière : esas-epge-retour-arriere.sql. Fichier à lancer EN ENTIER, sans rien sélectionner.
-- ============================================================

DO $esas$
declare
  v_valider constant boolean := true;   -- false = TEST À BLANC ; true = RÉEL
  v_nb_ecoles integer; v_nb_filieres integer; v_ord integer; v_n integer;
  c_ancien_nom constant text := 'CPGE — Classes Préparatoires aux Grandes Écoles (INP-HB)';
  c_nouveau_nom constant text := 'EPGE — École Préparatoire aux Grandes Écoles (ex-CPGE)';
begin
  -- ---------------- GARDES (arrêt, rien n'est modifié) ----------------
  if exists (select 1 from public.grandes_ecoles where id = 'esas') then
    raise exception 'GARDE : l''ESAS est déjà dans grandes_ecoles : rien n''est modifié.';
  end if;
  if not exists (select 1 from public.grandes_ecoles where id = 'esa') then
    raise exception 'GARDE : l''ESA (id esa) est introuvable, impossible de placer l''ESAS après elle : rien n''est modifié.';
  end if;
  if not exists (select 1 from public.grandes_ecoles where id = 'cpge-inphb') then
    raise exception 'GARDE : la CPGE de l''INP-HB (id cpge-inphb) est introuvable : rien n''est modifié.';
  end if;
  if (select nom from public.grandes_ecoles where id = 'cpge-inphb') is distinct from c_ancien_nom then
    raise exception 'GARDE : le nom actuel de cpge-inphb n''est pas « % » (il est « % ») : rien n''est modifié.',
      c_ancien_nom, (select nom from public.grandes_ecoles where id = 'cpge-inphb');
  end if;
  if exists (select 1 from public.grandes_ecoles where nom = c_nouveau_nom) then
    raise exception 'GARDE : une école porte déjà le nom « % » : rien n''est modifié.', c_nouveau_nom;
  end if;

  select count(*) into v_nb_ecoles from public.grandes_ecoles;
  select count(*) into v_nb_filieres from public.grande_ecole_filieres;

  -- ---------------- 1) ESAS, rangée juste après l'ESA ----------------
  select ordre + 1 into v_ord from public.grandes_ecoles where id = 'esa';
  update public.grandes_ecoles set ordre = ordre + 1 where ordre >= v_ord;

  insert into public.grandes_ecoles (id, nom, tutelle, ordre)
  values ('esas', 'ESAS — École Supérieure de l''Aéronautique et du Spatial', 'INP-HB', v_ord);

  insert into public.grande_ecole_filieres (grande_ecole_id, nom, bac, age, debouches, ordre)
  values ('esas', 'Techniciens Supérieurs en Aéronautique (TSAERO)', 'C, D, E, F1, F2, F3', '24 ans max',
          'Aviation civile, aéroports, compagnies aériennes, météorologie ; contrôleur d''aérodrome, agent d''opérations aériennes, chargé de maintenance, observateur météo, opérateur radio, agent de bureau d''études.', 0);

  -- ---------------- 2) CPGE -> EPGE (même id, seul le nom change) ----------------
  update public.grandes_ecoles set nom = c_nouveau_nom where id = 'cpge-inphb';
  get diagnostics v_n = row_count;
  if v_n <> 1 then raise exception 'ÉCHEC : % ligne(s) renommée(s) au lieu de 1 : tout est annulé.', v_n; end if;

  -- ---------------- CONTRÔLES ----------------
  if (select count(*) from public.grandes_ecoles) <> v_nb_ecoles + 1 then
    raise exception 'ÉCHEC : nombre d''écoles inattendu : tout est annulé.';
  end if;
  if (select count(*) from public.grande_ecole_filieres) <> v_nb_filieres + 1 then
    raise exception 'ÉCHEC : nombre de filières inattendu : tout est annulé.';
  end if;
  if (select count(*) from (select ordre from public.grandes_ecoles group by ordre having count(*) > 1) d) <> 0 then
    raise exception 'ÉCHEC : deux écoles ont le même ordre : tout est annulé.';
  end if;

  if not v_valider then
    raise exception 'TEST À BLANC RÉUSSI : l''ESAS (1 filière TSAERO) serait ajoutée en position %, et la CPGE renommée EPGE. RIEN N''A ÉTÉ ENREGISTRÉ.', v_ord;
  end if;
  raise notice 'TERMINÉ : ESAS ajoutée (position %), CPGE renommée EPGE.', v_ord;
end;
$esas$;

-- Vérification : l'ESAS juste après l'ESA, l'EPGE à la place de la CPGE, aucun ordre en double.
select id, nom, tutelle, ordre from public.grandes_ecoles order by ordre;
select grande_ecole_id, nom, bac, age from public.grande_ecole_filieres where grande_ecole_id in ('esas','cpge-inphb') order by grande_ecole_id, ordre;
