-- Configuración de Supabase para el respaldo automático de HyS Panel.
-- Ejecutar una vez en: Supabase Dashboard -> SQL Editor -> New query -> Run.

-- 1) Bucket privado para los respaldos (cada usuario guarda su archivo en su carpeta)
insert into storage.buckets (id, name, public)
values ('respaldos', 'respaldos', false)
on conflict (id) do nothing;

-- 2) Políticas: cada usuario autenticado solo puede leer/escribir/borrar su propia carpeta.
--    El archivo se guarda en: respaldos/<user_id>/respaldo.json
drop policy if exists "respaldos_propios_select" on storage.objects;
drop policy if exists "respaldos_propios_insert" on storage.objects;
drop policy if exists "respaldos_propios_update" on storage.objects;
drop policy if exists "respaldos_propios_delete" on storage.objects;

create policy "respaldos_propios_select" on storage.objects
for select to authenticated
using (bucket_id = 'respaldos' and (storage.foldername(name))[1] = auth.uid()::text);

create policy "respaldos_propios_insert" on storage.objects
for insert to authenticated
with check (bucket_id = 'respaldos' and (storage.foldername(name))[1] = auth.uid()::text);

create policy "respaldos_propios_update" on storage.objects
for update to authenticated
using (bucket_id = 'respaldos' and (storage.foldername(name))[1] = auth.uid()::text)
with check (bucket_id = 'respaldos' and (storage.foldername(name))[1] = auth.uid()::text);

create policy "respaldos_propios_delete" on storage.objects
for delete to authenticated
using (bucket_id = 'respaldos' and (storage.foldername(name))[1] = auth.uid()::text);
