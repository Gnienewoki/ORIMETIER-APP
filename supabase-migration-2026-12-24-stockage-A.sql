-- ============================================================
-- ORIMETIER — Stockage orimetier-chat : FICHIER A, RÈGLES SERRÉES.
-- À lancer seulement après le test à blanc (pret_pour_A = true). Tout ou rien.
--  - 10 Mo maximum par fichier ;
--  - images (jpeg, png, webp, gif, heic, heif) et PDF seulement, pas de SVG ;
--  - dépôt seulement dans chat/, avatars/, annonces/, etablissements/.
-- Ne change rien aux fichiers déjà présents ni à leur affichage (le stockage reste
-- en lecture publique par lien). Retour arrière : fichier retour-arriere.
-- ============================================================
begin;

do $garde$
begin
  if not exists (select 1 from storage.buckets where id = 'orimetier-chat') then
    raise exception 'Stockage orimetier-chat introuvable. Rien n''a été changé.';
  end if;
  if exists (select 1 from pg_policies where schemaname = 'storage' and tablename = 'objects'
             and policyname = 'orimetier-chat depot encadre') then
    raise exception 'Règles déjà appliquées. Rien n''a été changé.';
  end if;
end;
$garde$;

update storage.buckets
set file_size_limit = 10485760,
    allowed_mime_types = array['image/jpeg','image/png','image/webp','image/gif',
                               'image/heic','image/heif','application/pdf']
where id = 'orimetier-chat';

drop policy "Public insert orimetier-chat 103pjqd_0" on storage.objects;

create policy "orimetier-chat depot encadre"
on storage.objects for insert
to anon, authenticated
with check (
  bucket_id = 'orimetier-chat'
  and array_length(storage.foldername(name), 1) = 1
  and (storage.foldername(name))[1] in ('chat', 'avatars', 'annonces', 'etablissements')
);

commit;

-- Contrôle (lecture seule) : doit montrer taille max = 10485760, les 7 types,
-- et une seule règle INSERT « orimetier-chat depot encadre » (roles anon,authenticated).
select 'bucket' as quoi, id::text as nom,
  'public=' || public::text
  || ' | taille max=' || coalesce(file_size_limit::text, 'aucune')
  || ' | types=' || coalesce(array_to_string(allowed_mime_types, ','), 'tous') as detail
from storage.buckets
where id = 'orimetier-chat'
union all
select 'regle ' || cmd, policyname::text,
  'roles=' || array_to_string(roles, ',') || ' | depot=' || coalesce(with_check, '-')
from pg_policies
where schemaname = 'storage' and tablename = 'objects';
