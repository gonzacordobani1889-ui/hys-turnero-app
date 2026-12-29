-- Configuración de Supabase para el respaldo automático de HyS Panel.
--
-- PASO 1 (sin SQL): en Supabase Dashboard -> Storage -> New bucket
--   Nombre: respaldos
--   Public bucket: DEJAR DESACTIVADO (privado)
--
-- PASO 2: SQL Editor -> New query -> pegar y correr este script.
-- Crea una única política RLS: cada usuario autenticado solo puede leer,
-- crear, modificar y borrar archivos dentro de su propia carpeta:
--   respaldos/<user_id>/respaldo.json

-- Limpieza de versiones anteriores de las políticas (por si ya se corrieron)
drop policy if exists "respaldos_propios_select" on storage.objects;
drop policy if exists "respaldos_propios_insert" on storage.objects;
drop policy if exists "respaldos_propios_update" on storage.objects;
drop policy if exists "respaldos_propios_delete" on storage.objects;
drop policy if exists "respaldos_propios_all" on storage.objects;

-- Una sola política para todas las operaciones (select, insert, update, delete)
create policy "respaldos_propios_all" on storage.objects
for all to authenticated
using (
  bucket_id = 'respaldos'
  and (storage.foldername(name))[1] = auth.uid()::text
)
with check (
  bucket_id = 'respaldos'
  and (storage.foldername(name))[1] = auth.uid()::text
);
