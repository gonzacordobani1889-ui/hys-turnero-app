-- ============================================================================
-- HyS Panel — Módulo Planillas (Fase B/C)
-- Ejecutar UNA VEZ en Supabase Dashboard -> SQL Editor -> New query -> Run.
-- Crea: normas (biblioteca legal), planillas (plantillas propias/copias/archivos),
--       planilla_registros (registros completados) y el bucket privado de archivos.
-- Cada usuario solo ve/edita sus propias planillas y registros (RLS).
-- Requiere haber iniciado sesión con email/contraseña en la app (auth.users).
-- ============================================================================

-- 1) BIBLIOTECA LEGAL (solo lectura para usuarios; la actualiza el administrador)
create table if not exists public.normas (
  id text primary key,
  codigo text not null,
  tipo text,
  organismo text,
  titulo text not null,
  resumen text,
  anio int,
  estado text default 'vigente',
  etiquetas text[] default '{}',
  contenido text,
  url_oficial text,
  verificado_en date,
  actualizado_en timestamptz not null default now()
);
alter table public.normas enable row level security;
drop policy if exists "normas_lectura_autenticados" on public.normas;
create policy "normas_lectura_autenticados" on public.normas
for select to authenticated using (true);
grant select on public.normas to authenticated;

-- 2) PLANILLAS PROPIAS / COPIAS / ARCHIVOS SUBIDOS
create table if not exists public.planillas (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  nombre text not null,
  descripcion text,
  categoria text,
  origen text not null default 'propia' check (origen in ('propia','copia','archivo')),
  base_oficial text,
  base_legal text[] default '{}',
  schema jsonb,
  encabezado jsonb,
  archivo_path text,
  archivo_nombre text,
  archivo_mime text,
  archivo_bytes bigint,
  version int not null default 1,
  creado_en timestamptz not null default now(),
  actualizado_en timestamptz not null default now()
);
create index if not exists planillas_user_idx on public.planillas(user_id);
alter table public.planillas enable row level security;

drop policy if exists "planillas_propias_select" on public.planillas;
create policy "planillas_propias_select" on public.planillas
for select to authenticated using (user_id = auth.uid());

drop policy if exists "planillas_propias_insert" on public.planillas;
create policy "planillas_propias_insert" on public.planillas
for insert to authenticated with check (user_id = auth.uid());

drop policy if exists "planillas_propias_update" on public.planillas;
create policy "planillas_propias_update" on public.planillas
for update to authenticated
using (user_id = auth.uid()) with check (user_id = auth.uid());

drop policy if exists "planillas_propias_delete" on public.planillas;
create policy "planillas_propias_delete" on public.planillas
for delete to authenticated using (user_id = auth.uid());

grant select, insert, update, delete on public.planillas to authenticated;

-- 3) REGISTROS (planillas completadas en obra)
create table if not exists public.planilla_registros (
  id uuid primary key default gen_random_uuid(),
  planilla_id uuid references public.planillas(id) on delete set null,
  user_id uuid not null references auth.users(id) on delete cascade,
  planilla_nombre text not null,
  planilla_version int,
  schema_snapshot jsonb not null,
  encabezado_snapshot jsonb,
  data jsonb not null default '{}',
  empresa text,
  obra text,
  fecha date,
  estado text not null default 'borrador' check (estado in ('borrador','finalizado')),
  codigo text unique,
  pdf_path text,
  creado_en timestamptz not null default now(),
  finalizado_en timestamptz
);
alter table public.planilla_registros add column if not exists pdf_path text;
create index if not exists planilla_registros_user_idx on public.planilla_registros(user_id);
create index if not exists planilla_registros_planilla_idx on public.planilla_registros(planilla_id);
alter table public.planilla_registros enable row level security;

drop policy if exists "registros_propios_select" on public.planilla_registros;
create policy "registros_propios_select" on public.planilla_registros
for select to authenticated using (user_id = auth.uid());

drop policy if exists "registros_propios_insert" on public.planilla_registros;
create policy "registros_propios_insert" on public.planilla_registros
for insert to authenticated with check (user_id = auth.uid());

drop policy if exists "registros_propios_update" on public.planilla_registros;
create policy "registros_propios_update" on public.planilla_registros
for update to authenticated
using (user_id = auth.uid()) with check (user_id = auth.uid());

drop policy if exists "registros_propios_delete" on public.planilla_registros;
create policy "registros_propios_delete" on public.planilla_registros
for delete to authenticated using (user_id = auth.uid());

grant select, insert, update, delete on public.planilla_registros to authenticated;

-- Actualizar automáticamente "actualizado_en"
create or replace function public.tocar_actualizado_en()
returns trigger language plpgsql as $$
begin
  new.actualizado_en = now();
  return new;
end;
$$;
drop trigger if exists planillas_tocar_actualizado on public.planillas;
create trigger planillas_tocar_actualizado
before update on public.planillas
for each row execute function public.tocar_actualizado_en();

-- 4) BUCKET PRIVADO PARA ARCHIVOS SUBIDOS (PDF/imagen) — carpeta por usuario
insert into storage.buckets (id, name, public)
values ('planillas-archivos', 'planillas-archivos', false)
on conflict (id) do nothing;

drop policy if exists "planillas_archivos_propios" on storage.objects;
create policy "planillas_archivos_propios" on storage.objects
for all to authenticated
using (
  bucket_id = 'planillas-archivos'
  and (storage.foldername(name))[1] = auth.uid()::text
)
with check (
  bucket_id = 'planillas-archivos'
  and (storage.foldername(name))[1] = auth.uid()::text
);

-- Nota: la biblioteca normativa de la Fase A viaja embebida en la app (funciona offline).
-- La tabla public.normas queda lista para sincronizar/actualizar las normas desde la nube.
