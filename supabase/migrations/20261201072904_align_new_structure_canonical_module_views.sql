-- Canonical module access layer for New Structure.
-- Legacy storage tables remain temporarily as implementation backing tables.
create or replace view public."Audit" with (security_invoker = true) as
  select * from public.audits;
create or replace view public."Media" with (security_invoker = true) as
  select * from public.media;
create or replace view public."Icon" with (security_invoker = true) as
  select * from public.media where file_type = 'Icon';
create or replace view public."Region" with (security_invoker = true) as
  select * from public.regions;
create or replace view public."Setting" with (security_invoker = true) as
  select * from public.settings;
create or replace view public."Service" with (security_invoker = true) as
  select * from public.what_we_do;
create or replace view public."Product" with (security_invoker = true) as
  select * from public.related_products;
create or replace view public."Workshop" with (security_invoker = true) as
  select * from public.workshops;
create or replace view public."Technician" with (security_invoker = true) as
  select * from public.technicians;
create or replace view public."Gallery" with (security_invoker = true) as
  select * from public.media where file_type in ('Image','Video','Document');
create or replace view public."User" with (security_invoker = true) as
  select * from public.profiles;
create or replace view public."Role" with (security_invoker = true) as
  select * from public.roles;
create or replace view public."Permission" with (security_invoker = true) as
  select * from public.permissions;

create table if not exists public."Language" (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  code varchar(20) not null unique,
  native_name text not null,
  is_default boolean not null default false,
  created_at timestamptz not null default now()
);
alter table public."Language" enable row level security;
drop policy if exists language_public_read on public."Language";
create policy language_public_read on public."Language"
  for select to anon, authenticated using (true);
drop policy if exists language_admin_insert on public."Language";
create policy language_admin_insert on public."Language"
  for insert to authenticated
  with check ((select private.effective_role_name()) in ('Owner','Admin'));
drop policy if exists language_admin_update on public."Language";
create policy language_admin_update on public."Language"
  for update to authenticated
  using ((select private.effective_role_name()) in ('Owner','Admin'))
  with check ((select private.effective_role_name()) in ('Owner','Admin'));
drop policy if exists language_admin_delete on public."Language";
create policy language_admin_delete on public."Language"
  for delete to authenticated
  using ((select private.effective_role_name()) in ('Owner','Admin'));

insert into public."Language"(name,code,native_name,is_default)
values ('English','en','English',true),('Bangla','bn','বাংলা',false),('Arabic','ar','العربية',false)
on conflict(code) do update set name=excluded.name,native_name=excluded.native_name;

create table if not exists public."Theme" (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  configuration jsonb not null default '{}'::jsonb,
  is_active boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index if not exists theme_single_active_idx on public."Theme"(is_active) where is_active;
alter table public."Theme" enable row level security;
drop policy if exists theme_public_read on public."Theme";
create policy theme_public_read on public."Theme"
  for select to anon, authenticated using (true);
drop policy if exists theme_admin_insert on public."Theme";
create policy theme_admin_insert on public."Theme"
  for insert to authenticated
  with check ((select private.effective_role_name()) in ('Owner','Admin'));
drop policy if exists theme_admin_update on public."Theme";
create policy theme_admin_update on public."Theme"
  for update to authenticated
  using ((select private.effective_role_name()) in ('Owner','Admin'))
  with check ((select private.effective_role_name()) in ('Owner','Admin'));
drop policy if exists theme_admin_delete on public."Theme";
create policy theme_admin_delete on public."Theme"
  for delete to authenticated
  using ((select private.effective_role_name()) in ('Owner','Admin'));

insert into public."Theme"(name,configuration,is_active)
values
 ('Classic','{"light":{},"dark":{}}'::jsonb,true),
 ('Modern','{"light":{},"dark":{}}'::jsonb,false),
 ('Future','{"light":{},"dark":{}}'::jsonb,false)
on conflict(name) do nothing;

insert into public.what_we_do(name,slug,description)
values ('Maintenance','maintenance',null),('Home Delivery','home-delivery',null)
on conflict(slug) do nothing;

insert into public.related_products(name,slug,description)
values ('Security Camera','security-camera',null)
on conflict(slug) do nothing;

grant select on public."Audit" to authenticated;
grant select on public."Media",public."Icon",public."Region",public."Service",public."Product",public."Workshop",public."Technician",public."Gallery" to anon,authenticated;
grant select on public."Setting" to anon,authenticated;
grant select on public."User",public."Role",public."Permission" to authenticated;
grant select,insert,update,delete on public."Language",public."Theme" to authenticated;
grant select on public."Language",public."Theme" to anon;
