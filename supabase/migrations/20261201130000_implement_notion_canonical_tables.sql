begin;

create table if not exists public."Product Category" (
 id uuid primary key default gen_random_uuid(), name text not null, slug text not null unique,
 created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
 constraint product_category_name_nonempty check(length(btrim(name))>0),
 constraint product_category_slug_format check(slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$')
);
alter table public."Product Category" enable row level security;
drop policy if exists "Product Category public read" on public."Product Category";
create policy "Product Category public read" on public."Product Category" for select to anon,authenticated using(true);
drop policy if exists "Product Category admin manage" on public."Product Category";
create policy "Product Category admin manage" on public."Product Category" for all to authenticated
 using(private.current_user_is_admin_or_owner()) with check(private.current_user_is_admin_or_owner());
grant select on public."Product Category" to anon,authenticated;
grant insert,update,delete on public."Product Category" to authenticated;
insert into public."Product Category"(name,slug) values
 ('Television','television'),('Phone','phone'),('Satellite Dish','satellite-dish'),('Security Camera','security-camera')
on conflict(slug) do update set name=excluded.name,updated_at=now();

create table if not exists public."Contact" (
 id uuid primary key default gen_random_uuid(), type text not null, name text not null, value text,
 created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
 constraint contact_type_nonempty check(length(btrim(type))>0),
 constraint contact_name_nonempty check(length(btrim(name))>0)
);
alter table public."Contact" enable row level security;
drop policy if exists "Contact public read" on public."Contact";
create policy "Contact public read" on public."Contact" for select to anon,authenticated using(true);
drop policy if exists "Contact admin manage" on public."Contact";
create policy "Contact admin manage" on public."Contact" for all to authenticated
 using(private.current_user_is_admin_or_owner()) with check(private.current_user_is_admin_or_owner());
grant select on public."Contact" to anon,authenticated;
grant insert,update,delete on public."Contact" to authenticated;

create or replace view public."What We Do" with (security_invoker=true) as
 select id,name,slug,description,created_at,updated_at,icon_media_id from public.what_we_do;
create or replace view public."Our Products" with (security_invoker=true) as
 select id,name,slug,description,created_at,updated_at,icon_media_id from public.related_products
 where name in ('LED TV','TV Remote','TV Stand','TV Wall Mount','Remote Battery','Feature Phone','Smartphone','Phone Cover','Phone Display','Satellite Dish','Satellite LNB','Satellite Receiver','Coaxial Cable','HDMI Cable','Receiver Charger','Receiver Remote','Security Camera','Camera DVR','Camera Adapter')
 with local check option;
create or replace view public."Our Workshops" with (security_invoker=true) as
 select id,name,slug,description,location,map_url,icon_media_id,created_at,updated_at from public.workshops;
create or replace view public."Our Technicians" with (security_invoker=true) as
 select id,name,slug,description,skill,phone_number,whatsapp,email,icon_media_id,created_at,updated_at from public.technicians;
create or replace view public."Photo" with (security_invoker=true) as
 select id,name,slug,description,file_type,file_path,url,original_filename,mime_type,file_size,created_at,updated_at from public.media where file_type='Image'
 with local check option;
create or replace view public."Video" with (security_invoker=true) as
 select id,name,slug,description,file_type,file_path,url,original_filename,mime_type,file_size,created_at,updated_at from public.media where file_type='Video'
 with local check option;
create or replace view public."Gallery" with (security_invoker=true) as
 select id,name,slug,description,file_type,file_path,url,original_filename,mime_type,file_size,created_at,updated_at from public.media where file_type in ('Image','Video');

insert into public.related_products(name,slug,description) values
 ('LED TV','led-tv','LED television.'),('Feature Phone','feature-phone','Feature phones.'),
 ('Smartphone','smartphone','Smartphones.'),('Camera DVR','camera-dvr','Digital video recorder for security cameras.'),
 ('Camera Adapter','camera-adapter','Power adapter for security cameras.')
on conflict(slug) do nothing;

insert into public.permissions(name,action)
select p.name,a.action from (values('content.product_category'),('content.contact')) p(name)
cross join (values('View'),('Create'),('Update'),('Delete')) a(action)
on conflict do nothing;

grant select,insert,update,delete on public."What We Do",public."Our Products",public."Our Workshops",public."Our Technicians",public."Photo",public."Video",public."Gallery" to anon,authenticated;
grant select on public."Icon" to anon,authenticated;
commit;