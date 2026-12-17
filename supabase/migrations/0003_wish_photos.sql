-- Fotos que suben las personas cuando la tienda no deja leer el producto
-- (o cuando la foto que encontramos no es la correcta).
--
-- Bucket público: las invitadas ven la lista sin cuenta, así que la foto se
-- sirve por URL pública (el nombre es un UUID, no se puede adivinar).
-- Escritura: solo usuarias logueadas y solo dentro de su carpeta
-- "<auth.uid()>/<uuid>.jpg". Leer por API (listar) también queda limitado a
-- la carpeta propia; la URL pública no pasa por RLS.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('wish-photos', 'wish-photos', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

create policy "wish_photos_insert_own_folder"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'wish-photos'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

-- Borrar desde la API necesita select + delete
create policy "wish_photos_select_own_folder"
  on storage.objects for select to authenticated
  using (
    bucket_id = 'wish-photos'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

create policy "wish_photos_delete_own_folder"
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'wish-photos'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );
