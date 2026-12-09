create table if not exists public.region (
  code text primary key,
  name text not null unique,
  sort_order integer not null default 0,
  is_active boolean not null default true
);
create table if not exists public.language (
  code text primary key,
  name text not null unique,
  sort_order integer not null default 0,
  is_active boolean not null default true
);
create table if not exists public.theme (
  code text primary key,
  name text not null unique,
  sort_order integer not null default 0,
  is_active boolean not null default true
);
create table if not exists public.service (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  slug text not null unique,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);
create table if not exists public.product (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  slug text not null unique,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);
create table if not exists public.workshop (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  slug text not null unique,
  description text,
  location text,
  map_url text,
  icon text,
  region_code text references public.region(code) on update cascade on delete set null,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);
create table if not exists public.technician (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  slug text not null unique,
  description text,
  skill text,
  phone_number text,
  whatsapp text,
  email text,
  icon text,
  region_code text references public.region(code) on update cascade on delete set null,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);
create table if not exists public.home_section (
  code text primary key,
  name text not null,
  sort_order integer not null default 0,
  is_enabled boolean not null default true
);
create table if not exists public.site_setting (
  key text primary key,
  value jsonb not null default '{}'::jsonb
);

insert into public.region(code,name,sort_order) values
 ('global','Global',0),('bd','Bangladesh',1),('sa','Saudi Arabia',2)
on conflict (code) do update set name=excluded.name,sort_order=excluded.sort_order;
insert into public.language(code,name,sort_order) values
 ('en','English',0),('bn','Bangla',1),('ar','Arabic',2)
on conflict (code) do update set name=excluded.name,sort_order=excluded.sort_order;
insert into public.theme(code,name,sort_order) values
 ('classic','Classic',0),('modern','Modern',1),('future','Future',2)
on conflict (code) do update set name=excluded.name,sort_order=excluded.sort_order;
insert into public.service(name,slug,sort_order) values
 ('Buy','buy',0),('Sell','sell',1),('Repair','repair',2),('Install','install',3),
 ('Setup','setup',4),('Maintenance','maintenance',5),('Home Delivery','home-delivery',6)
on conflict (slug) do update set name=excluded.name,sort_order=excluded.sort_order;
insert into public.product(name,slug,sort_order) values
 ('Television','television',0),('Mobile Phone','mobile-phone',1),
 ('Satellite Dish','satellite-dish',2),('Security Camera','security-camera',3)
on conflict (slug) do update set name=excluded.name,sort_order=excluded.sort_order;
insert into public.workshop(name,slug,sort_order) values
 ('Aynul Television Servicing Center','aynul-television-servicing-center',0),
 ('Faruk Mobile Servicing Center','faruk-mobile-servicing-center',1),
 ('All Servicing Center','all-servicing-center',2)
on conflict (slug) do update set name=excluded.name,sort_order=excluded.sort_order;
insert into public.technician(name,slug,sort_order) values
 ('Aynul Haque','aynul-haque',0),('Omor Faruk','omor-faruk',1),('Roni Mia','roni-mia',2)
on conflict (slug) do update set name=excluded.name,sort_order=excluded.sort_order;
insert into public.home_section(code,name,sort_order,is_enabled) values
 ('intro','Intro',0,true),('service','Service',1,true),('product','Product',2,true),
 ('workshop','Workshop',3,true),('technician','Technician',4,true)
on conflict (code) do update set name=excluded.name,sort_order=excluded.sort_order;
insert into public.site_setting(key,value) values
 ('default_language','"en"'::jsonb),('default_region','"global"'::jsonb),('default_theme','"classic"'::jsonb)
on conflict (key) do nothing;

alter table public.region enable row level security;
alter table public.language enable row level security;
alter table public.theme enable row level security;
alter table public.service enable row level security;
alter table public.product enable row level security;
alter table public.workshop enable row level security;
alter table public.technician enable row level security;
alter table public.home_section enable row level security;
alter table public.site_setting enable row level security;

drop policy if exists "Public can read active regions" on public.region;
create policy "Public can read active regions" on public.region for select to anon, authenticated using (is_active);
drop policy if exists "Public can read active languages" on public.language;
create policy "Public can read active languages" on public.language for select to anon, authenticated using (is_active);
drop policy if exists "Public can read active themes" on public.theme;
create policy "Public can read active themes" on public.theme for select to anon, authenticated using (is_active);
drop policy if exists "Public can read active services" on public.service;
create policy "Public can read active services" on public.service for select to anon, authenticated using (is_active);
drop policy if exists "Public can read active products" on public.product;
create policy "Public can read active products" on public.product for select to anon, authenticated using (is_active);
drop policy if exists "Public can read active workshops" on public.workshop;
create policy "Public can read active workshops" on public.workshop for select to anon, authenticated using (is_active);
drop policy if exists "Public can read active technicians" on public.technician;
create policy "Public can read active technicians" on public.technician for select to anon, authenticated using (is_active);
drop policy if exists "Public can read enabled home sections" on public.home_section;
create policy "Public can read enabled home sections" on public.home_section for select to anon, authenticated using (is_enabled);
drop policy if exists "Public can read site settings" on public.site_setting;
create policy "Public can read site settings" on public.site_setting for select to anon, authenticated using (true);

grant usage on schema public to anon, authenticated;
grant select on public.region, public.language, public.theme, public.service, public.product, public.workshop, public.technician, public.home_section, public.site_setting to anon, authenticated;
