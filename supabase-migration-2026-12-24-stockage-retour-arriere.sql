-- ============================================================
-- ORIMETIER — Stockage orimetier-chat : RETOUR ARRIÈRE (seulement si un dépôt
-- légitime est refusé après le fichier A). Remet l'état du 24 déc. au matin :
-- pas de taille max, tous types, dépôt ouvert à tous dans le stockage. Tout ou rien.
-- ============================================================
begin;

do $garde$
begin
  if not exists (select 1 from pg_policies where schemaname = 'storage' and tablename = 'objects'
                 and policyname = 'orimetier-chat depot encadre') then
    raise exception 'Le fichier A n''a pas été appliqué. Rien n''a été changé.';
  end if;
end;
$garde$;

update storage.buckets
set file_size_limit = null, allowed_mime_types = null
where id = 'orimetier-chat';

drop policy "orimetier-chat depot encadre" on storage.objects;

create policy "Public insert orimetier-chat 103pjqd_0"
on storage.objects for insert
with check (bucket_id = 'orimetier-chat');

commit;
