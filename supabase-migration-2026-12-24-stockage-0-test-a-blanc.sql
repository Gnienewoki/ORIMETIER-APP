-- ============================================================
-- ORIMETIER — Stockage orimetier-chat : FICHIER 0, TEST À BLANC (LECTURE SEULE).
-- UNE seule requête, aucune écriture. À lancer AVANT le fichier A.
-- Attendu : pret_pour_A = true. Les colonnes fichiers_* comptent les fichiers DÉJÀ
-- présents qui ne passeraient pas les nouvelles règles : ils restent en place et
-- visibles, la règle ne s'applique qu'aux prochains dépôts.
-- ============================================================
with o as (
  select name,
         coalesce((metadata->>'size')::bigint, 0) as taille,
         coalesce(metadata->>'mimetype', '(vide)') as type
  from storage.objects
  where bucket_id = 'orimetier-chat'
),
p as (
  select policyname::text as nom
  from pg_policies
  where schemaname = 'storage' and tablename = 'objects'
),
etat as (
  select
    exists (select 1 from storage.buckets where id = 'orimetier-chat')                as bucket_trouve,
    exists (select 1 from p where nom = 'Public insert orimetier-chat 103pjqd_0')     as ancienne_regle_trouvee,
    exists (select 1 from p where nom = 'orimetier-chat depot encadre')               as deja_installe,
    (select count(*) from p)                                                          as nb_regles_stockage,
    (select count(*) from o)                                                          as nb_fichiers,
    (select count(*) from o where taille > 10485760)                                  as fichiers_plus_10mo,
    (select count(*) from o where type not in ('image/jpeg','image/png','image/webp','image/gif',
                                                'image/heic','image/heif','application/pdf')) as fichiers_type_refuse,
    (select count(*) from o where name not like '%/%'
        or split_part(name, '/', 1) not in ('chat','avatars','annonces','etablissements')) as fichiers_hors_dossiers,
    (select string_agg(distinct type, ', ') from o)                                   as types_presents
)
select (bucket_trouve and ancienne_regle_trouvee and not deja_installe) as pret_pour_A, *
from etat;
