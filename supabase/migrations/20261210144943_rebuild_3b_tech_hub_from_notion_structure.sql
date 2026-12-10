
create extension if not exists pgcrypto;
create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to anon, authenticated;

create table public.role(id uuid primary key default gen_random_uuid(), name text not null unique, is_permanent boolean not null default false, created_at timestamptz not null default now());
create table public.permission(id uuid primary key default gen_random_uuid(), permission_key text not null unique, action text not null check(action in ('Create','Read','Update','Delete')), resource text not null, created_at timestamptz not null default now());
create table public.profile(id uuid primary key references auth.users(id) on delete cascade, email text not null unique, name text, created_at timestamptz not null default now(), updated_at timestamptz not null default now());
create table public.user_role(user_id uuid not null references auth.users(id) on delete cascade, role_id uuid not null references public.role(id) on delete restrict, assigned_by uuid references auth.users(id) on delete set null, assigned_at timestamptz not null default now(), primary key(user_id,role_id));
create table public.role_permission(role_id uuid not null references public.role(id) on delete cascade, permission_id uuid not null references public.permission(id) on delete cascade, primary key(role_id,permission_id));
create table public.language(code text primary key, name text not null unique, direction text not null check(direction in ('ltr','rtl')), is_permanent boolean not null default true, created_at timestamptz not null default now());
create table public.region(code text primary key, name text not null unique, parent_code text references public.region(code) on update cascade on delete restrict, default_language_code text references public.language(code) on update cascade on delete restrict, is_permanent boolean not null default false, created_at timestamptz not null default now());
create table public.theme(code text primary key, name text not null unique, variables jsonb not null default '{}'::jsonb, is_permanent boolean not null default true, created_at timestamptz not null default now());
create table public.module(id uuid primary key default gen_random_uuid(), name text not null unique, title text not null, slug text not null unique check(slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'), description text, created_at timestamptz not null default now(), updated_at timestamptz not null default now());
create table public.content(id uuid primary key default gen_random_uuid(), name text not null, title text not null, slug text not null unique check(slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'), description text, skill text, location text, map text check(map is null or map ~* '^https?://'), phone_number text, whatsapp_link text check(whatsapp_link is null or whatsapp_link ~* '^https?://'), allowed_regions text[] not null default array['GLOBAL']::text[], allowed_roles text[] not null default array['Owner']::text[], created_by uuid references auth.users(id) on delete set null, created_at timestamptz not null default now(), updated_at timestamptz not null default now(), check(cardinality(allowed_regions)>0), check(cardinality(allowed_roles)>0));
create table public.relation(id uuid primary key default gen_random_uuid(), source_module_id uuid references public.module(id) on delete cascade, source_content_id uuid references public.content(id) on delete cascade, target_content_id uuid not null references public.content(id) on delete cascade, created_by uuid references auth.users(id) on delete set null, created_at timestamptz not null default now(), constraint relation_one_source check(num_nonnulls(source_module_id,source_content_id)=1), constraint relation_not_self check(source_content_id is null or source_content_id<>target_content_id), constraint relation_unique_module_content unique(source_module_id,target_content_id), constraint relation_unique_content_content unique(source_content_id,target_content_id));
create table public.photo(id uuid primary key default gen_random_uuid(), content_id uuid not null unique references public.content(id) on delete cascade, name text not null, title text not null, slug text not null unique check(slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'), description text, file_path text unique, external_url text check(external_url is null or external_url ~* '^https?://'), size_bytes bigint check(size_bytes is null or size_bytes between 0 and 5242880), mime_type text, created_at timestamptz not null default now(), updated_at timestamptz not null default now(), check(file_path is not null or external_url is not null));
create table public.video(id uuid primary key default gen_random_uuid(), content_id uuid not null unique references public.content(id) on delete cascade, name text not null, title text not null, slug text not null unique check(slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'), description text, file_path text unique, external_url text check(external_url is null or external_url ~* '^https?://'), size_bytes bigint check(size_bytes is null or size_bytes between 0 and 10485760), mime_type text, created_at timestamptz not null default now(), updated_at timestamptz not null default now(), check(file_path is not null or external_url is not null));
create table public.icon(id uuid primary key default gen_random_uuid(), name text not null unique, title text not null, slug text not null unique check(slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'), description text, file_path text not null unique, created_at timestamptz not null default now(), updated_at timestamptz not null default now());
create table public.style(id uuid primary key default gen_random_uuid(), name text not null unique, title text not null, slug text not null unique check(slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'), description text, style_values jsonb not null default '{}'::jsonb, created_at timestamptz not null default now(), updated_at timestamptz not null default now());
create table public.website_info(id uuid primary key default gen_random_uuid(), name text not null default '3B TECH HUB', title text not null default '3B TECH HUB', slug text not null default '3b-tech-hub' unique, description text, website_intro text, page_title text not null default '3B TECH HUB', logo_path text, default_region text not null default 'GLOBAL' references public.region(code), default_language text not null default 'en' references public.language(code), default_theme text not null default 'classic' references public.theme(code), color_mode text not null default 'system' check(color_mode in ('system','light','dark')), navigation_order text[] not null default array['home','profile','navigation']::text[], created_at timestamptz not null default now(), updated_at timestamptz not null default now());
create table public.activity(id uuid primary key default gen_random_uuid(), actor_id uuid references auth.users(id) on delete set null, action text not null, entity text not null, entity_id uuid, summary text not null, created_at timestamptz not null default now());

create index content_visibility_idx on public.content using gin(allowed_regions,allowed_roles);
create index relation_target_idx on public.relation(target_content_id);
create index relation_source_content_idx on public.relation(source_content_id);
create index relation_source_module_idx on public.relation(source_module_id);
create index activity_created_at_idx on public.activity(created_at desc);

create or replace function private.current_app_role() returns text language sql stable security definer set search_path=''
as $$ select coalesce((select r.name from public.user_role ur join public.role r on r.id=ur.role_id where ur.user_id=(select auth.uid()) order by case r.name when 'Owner' then 0 when 'Admin' then 1 when 'Member' then 2 else 3 end limit 1),'Visitor'); $$;
create or replace function private.current_app_region() returns text language sql stable set search_path=''
as $$ select coalesce(nullif((current_setting('request.headers',true)::jsonb->>'x-app-region'),''),'GLOBAL'); $$;
create or replace function private.has_permission(required_permission text) returns boolean language sql stable security definer set search_path=''
as $$ select case when (select auth.uid()) is null then false else exists(select 1 from public.user_role ur join public.role_permission rp on rp.role_id=ur.role_id join public.permission p on p.id=rp.permission_id where ur.user_id=(select auth.uid()) and p.permission_key=required_permission) end; $$;
create or replace function private.can_view_content(target_id uuid) returns boolean language sql stable security definer set search_path=''
as $$ select case when target_id is null then false else exists(select 1 from public.content c where c.id=target_id and c.allowed_roles @> array[private.current_app_role()]::text[] and (c.allowed_regions @> array['GLOBAL']::text[] or c.allowed_regions @> array[private.current_app_region()]::text[])) end; $$;
revoke all on function private.current_app_role(),private.current_app_region(),private.has_permission(text),private.can_view_content(uuid) from public;
grant execute on function private.current_app_role(),private.current_app_region(),private.has_permission(text),private.can_view_content(uuid) to anon,authenticated;

create or replace function private.set_updated_at() returns trigger language plpgsql set search_path=''
as $$ begin new.updated_at=now(); return new; end; $$;
create or replace function private.prevent_permanent_mutation() returns trigger language plpgsql set search_path=''
as $$ begin if old.is_permanent then raise exception 'Permanent records cannot be changed or deleted'; end if; if tg_op='DELETE' then return old; end if; return new; end; $$;
create trigger role_permanent_guard before update or delete on public.role for each row execute function private.prevent_permanent_mutation();
create trigger language_permanent_guard before update or delete on public.language for each row execute function private.prevent_permanent_mutation();
create trigger region_permanent_guard before update or delete on public.region for each row execute function private.prevent_permanent_mutation();
create trigger theme_permanent_guard before update or delete on public.theme for each row execute function private.prevent_permanent_mutation();

create or replace function private.enforce_content_visibility() returns trigger language plpgsql set search_path=''
as $$ begin new.allowed_regions:=array(select distinct x from unnest(coalesce(new.allowed_regions,array[]::text[])||array['GLOBAL']::text[]) x); new.allowed_roles:=array(select distinct x from unnest(coalesce(new.allowed_roles,array[]::text[])||array['Owner']::text[]) x); return new; end; $$;
create trigger content_visibility_guard before insert or update on public.content for each row execute function private.enforce_content_visibility();

create or replace function private.prevent_owner_assignment() returns trigger language plpgsql security definer set search_path=''
as $$ declare owner_role_id uuid; begin select id into owner_role_id from public.role where name='Owner'; if new.role_id=owner_role_id then if (select auth.uid()) is not null and not private.has_permission('user.update') then raise exception 'Only the Owner can assign the Owner role'; end if; if exists(select 1 from public.user_role ur where ur.role_id=owner_role_id and ur.user_id<>new.user_id) then raise exception 'Only one Owner account is allowed'; end if; end if; return new; end; $$;
create trigger user_role_owner_guard before insert or update on public.user_role for each row execute function private.prevent_owner_assignment();

create or replace function private.handle_new_user() returns trigger language plpgsql security definer set search_path=''
as $$ declare member_role_id uuid; begin insert into public.profile(id,email,name) values(new.id,lower(new.email),coalesce(new.raw_user_meta_data->>'name','')) on conflict(id) do update set email=excluded.email; select id into member_role_id from public.role where name='Member'; if member_role_id is not null then insert into public.user_role(user_id,role_id) values(new.id,member_role_id) on conflict do nothing; end if; return new; end; $$;
revoke all on function private.handle_new_user() from public,anon,authenticated;
create trigger on_auth_user_created after insert on auth.users for each row execute function private.handle_new_user();

create or replace function private.log_activity() returns trigger language plpgsql security definer set search_path=''
as $$ declare rid uuid; label text; op text; begin if tg_op='DELETE' then rid:=old.id; label:=coalesce(to_jsonb(old)->>'title',to_jsonb(old)->>'name',to_jsonb(old)->>'slug',rid::text); op:='delete'; else rid:=new.id; label:=coalesce(to_jsonb(new)->>'title',to_jsonb(new)->>'name',to_jsonb(new)->>'slug',rid::text); op:=lower(tg_op); end if; insert into public.activity(actor_id,action,entity,entity_id,summary) values((select auth.uid()),op,tg_table_name,rid,initcap(op)||' '||tg_table_name||': '||label); if tg_op='DELETE' then return old; end if; return new; end; $$;
revoke all on function private.log_activity() from public,anon,authenticated;

create trigger module_updated before update on public.module for each row execute function private.set_updated_at();
create trigger content_updated before update on public.content for each row execute function private.set_updated_at();
create trigger profile_updated before update on public.profile for each row execute function private.set_updated_at();
create trigger photo_updated before update on public.photo for each row execute function private.set_updated_at();
create trigger video_updated before update on public.video for each row execute function private.set_updated_at();
create trigger icon_updated before update on public.icon for each row execute function private.set_updated_at();
create trigger style_updated before update on public.style for each row execute function private.set_updated_at();
create trigger website_info_updated before update on public.website_info for each row execute function private.set_updated_at();
create trigger module_activity after insert or update or delete on public.module for each row execute function private.log_activity();
create trigger content_activity after insert or update or delete on public.content for each row execute function private.log_activity();
create trigger relation_activity after insert or update or delete on public.relation for each row execute function private.log_activity();
create trigger photo_activity after insert or update or delete on public.photo for each row execute function private.log_activity();
create trigger video_activity after insert or update or delete on public.video for each row execute function private.log_activity();
create trigger icon_activity after insert or update or delete on public.icon for each row execute function private.log_activity();
create trigger style_activity after insert or update or delete on public.style for each row execute function private.log_activity();
create trigger website_info_activity after insert or update or delete on public.website_info for each row execute function private.log_activity();

alter table public.role enable row level security;
alter table public.permission enable row level security;
alter table public.profile enable row level security;
alter table public.user_role enable row level security;
alter table public.role_permission enable row level security;
alter table public.language enable row level security;
alter table public.region enable row level security;
alter table public.theme enable row level security;
alter table public.module enable row level security;
alter table public.content enable row level security;
alter table public.relation enable row level security;
alter table public.photo enable row level security;
alter table public.video enable row level security;
alter table public.icon enable row level security;
alter table public.style enable row level security;
alter table public.website_info enable row level security;
alter table public.activity enable row level security;

create policy role_read on public.role for select to authenticated using(true);
create policy role_insert on public.role for insert to authenticated with check(private.has_permission('role.create'));
create policy role_update on public.role for update to authenticated using(private.has_permission('role.update')) with check(private.has_permission('role.update'));
create policy role_delete on public.role for delete to authenticated using(private.has_permission('role.delete'));
create policy permission_read on public.permission for select to authenticated using(true);
create policy permission_insert on public.permission for insert to authenticated with check(private.has_permission('permission.create'));
create policy permission_update on public.permission for update to authenticated using(private.has_permission('permission.update')) with check(private.has_permission('permission.update'));
create policy permission_delete on public.permission for delete to authenticated using(private.has_permission('permission.delete'));
create policy profile_read on public.profile for select to authenticated using(id=(select auth.uid()) or private.has_permission('user.read'));
create policy profile_update on public.profile for update to authenticated using(id=(select auth.uid()) or private.has_permission('user.update')) with check(id=(select auth.uid()) or private.has_permission('user.update'));
create policy user_role_read on public.user_role for select to authenticated using(user_id=(select auth.uid()) or private.has_permission('user.read'));
create policy user_role_insert on public.user_role for insert to authenticated with check(private.has_permission('user.update'));
create policy user_role_update on public.user_role for update to authenticated using(private.has_permission('user.update')) with check(private.has_permission('user.update'));
create policy user_role_delete on public.user_role for delete to authenticated using(private.has_permission('user.update'));
create policy role_permission_read on public.role_permission for select to authenticated using(true);
create policy role_permission_insert on public.role_permission for insert to authenticated with check(private.has_permission('permission.update'));
create policy role_permission_update on public.role_permission for update to authenticated using(private.has_permission('permission.update')) with check(private.has_permission('permission.update'));
create policy role_permission_delete on public.role_permission for delete to authenticated using(private.has_permission('permission.update'));

create policy language_read on public.language for select to anon,authenticated using(true);
create policy language_insert on public.language for insert to authenticated with check(private.has_permission('language.create'));
create policy language_update on public.language for update to authenticated using(private.has_permission('language.update')) with check(private.has_permission('language.update'));
create policy language_delete on public.language for delete to authenticated using(private.has_permission('language.delete'));
create policy region_read on public.region for select to anon,authenticated using(true);
create policy region_insert on public.region for insert to authenticated with check(private.has_permission('region.create'));
create policy region_update on public.region for update to authenticated using(private.has_permission('region.update')) with check(private.has_permission('region.update'));
create policy region_delete on public.region for delete to authenticated using(private.has_permission('region.delete'));
create policy theme_read on public.theme for select to anon,authenticated using(true);
create policy theme_insert on public.theme for insert to authenticated with check(private.has_permission('theme.create'));
create policy theme_update on public.theme for update to authenticated using(private.has_permission('theme.update')) with check(private.has_permission('theme.update'));
create policy theme_delete on public.theme for delete to authenticated using(private.has_permission('theme.delete'));

create policy module_read on public.module for select to anon,authenticated using(true);
create policy module_insert on public.module for insert to authenticated with check(private.has_permission('module.create'));
create policy module_update on public.module for update to authenticated using(private.has_permission('module.update')) with check(private.has_permission('module.update'));
create policy module_delete on public.module for delete to authenticated using(private.has_permission('module.delete'));

create policy content_anon_read on public.content for select to anon using(private.can_view_content(id));
create policy content_auth_read on public.content for select to authenticated using(private.can_view_content(id) or created_by=(select auth.uid()) or private.has_permission('content.read'));
create policy content_insert on public.content for insert to authenticated with check(private.has_permission('content.create'));
create policy content_update on public.content for update to authenticated using(private.has_permission('content.update')) with check(private.has_permission('content.update'));
create policy content_delete on public.content for delete to authenticated using(private.has_permission('content.delete'));

create policy relation_anon_read on public.relation for select to anon using(private.can_view_content(target_content_id) and (source_module_id is not null or private.can_view_content(source_content_id)));
create policy relation_auth_read on public.relation for select to authenticated using(private.has_permission('relation.read') or (private.can_view_content(target_content_id) and (source_module_id is not null or private.can_view_content(source_content_id))));
create policy relation_insert on public.relation for insert to authenticated with check(private.has_permission('relation.create'));
create policy relation_update on public.relation for update to authenticated using(private.has_permission('relation.update')) with check(private.has_permission('relation.update'));
create policy relation_delete on public.relation for delete to authenticated using(private.has_permission('relation.delete'));

create policy photo_anon_read on public.photo for select to anon using(private.can_view_content(content_id));
create policy photo_auth_read on public.photo for select to authenticated using(private.can_view_content(content_id) or private.has_permission('photo.read'));
create policy photo_insert on public.photo for insert to authenticated with check(private.has_permission('photo.create'));
create policy photo_update on public.photo for update to authenticated using(private.has_permission('photo.update')) with check(private.has_permission('photo.update'));
create policy photo_delete on public.photo for delete to authenticated using(private.has_permission('photo.delete'));
create policy video_anon_read on public.video for select to anon using(private.can_view_content(content_id));
create policy video_auth_read on public.video for select to authenticated using(private.can_view_content(content_id) or private.has_permission('video.read'));
create policy video_insert on public.video for insert to authenticated with check(private.has_permission('video.create'));
create policy video_update on public.video for update to authenticated using(private.has_permission('video.update')) with check(private.has_permission('video.update'));
create policy video_delete on public.video for delete to authenticated using(private.has_permission('video.delete'));

create policy icon_read on public.icon for select to anon,authenticated using(true);
create policy icon_insert on public.icon for insert to authenticated with check(private.has_permission('icon.create'));
create policy icon_update on public.icon for update to authenticated using(private.has_permission('icon.update')) with check(private.has_permission('icon.update'));
create policy icon_delete on public.icon for delete to authenticated using(private.has_permission('icon.delete'));
create policy style_read on public.style for select to anon,authenticated using(true);
create policy style_insert on public.style for insert to authenticated with check(private.has_permission('style.create'));
create policy style_update on public.style for update to authenticated using(private.has_permission('style.update')) with check(private.has_permission('style.update'));
create policy style_delete on public.style for delete to authenticated using(private.has_permission('style.delete'));
create policy website_info_read on public.website_info for select to anon,authenticated using(true);
create policy website_info_insert on public.website_info for insert to authenticated with check(private.has_permission('website_info.create'));
create policy website_info_update on public.website_info for update to authenticated using(private.has_permission('website_info.update')) with check(private.has_permission('website_info.update'));
create policy website_info_delete on public.website_info for delete to authenticated using(private.has_permission('website_info.delete'));
create policy activity_read on public.activity for select to authenticated using(actor_id=(select auth.uid()) or private.has_permission('activity.read'));

grant usage on schema public to anon,authenticated;
grant select on public.language,public.region,public.theme,public.module,public.content,public.relation,public.photo,public.video,public.icon,public.style,public.website_info to anon;
grant select on public.role,public.permission,public.profile,public.user_role,public.role_permission,public.language,public.region,public.theme,public.module,public.content,public.relation,public.photo,public.video,public.icon,public.style,public.website_info,public.activity to authenticated;
grant insert,update,delete on public.role,public.permission,public.profile,public.user_role,public.role_permission,public.language,public.region,public.theme,public.module,public.content,public.relation,public.photo,public.video,public.icon,public.style,public.website_info to authenticated;

insert into public.role(name,is_permanent) values('Owner',true),('Admin',false),('Member',false),('Visitor',true) on conflict(name) do nothing;
insert into public.permission(permission_key,action,resource)
select resource||'.'||lower(action),action,resource
from unnest(array['module','content','relation','photo','video','icon','style','region','language','theme','website_info','user','role','permission','activity']::text[]) resource
cross join unnest(array['Create','Read','Update','Delete']::text[]) action on conflict(permission_key) do nothing;
insert into public.role_permission(role_id,permission_id)
select r.id,p.id from public.role r cross join public.permission p where r.name='Owner' on conflict do nothing;

insert into public.language(code,name,direction,is_permanent) values('en','English','ltr',true),('bn','Bengali','ltr',true),('ar','Arabic','rtl',true) on conflict(code) do nothing;
insert into public.region(code,name,default_language_code,is_permanent) values('GLOBAL','Global','en',true),('BD','Bangladesh','bn',false),('SA','Saudi Arabia','ar',false) on conflict(code) do nothing;
insert into public.theme(code,name,variables,is_permanent) values('classic','Classic','{}'::jsonb,true),('modern','Modern','{}'::jsonb,true),('future','Future','{}'::jsonb,true) on conflict(code) do nothing;

insert into public.module(name,title,slug,description) values('Service','Service','service',''),('Product','Product','product',''),('Workshop','Workshop','workshop',''),('Technician','Technician','technician',''),('Gallery','Gallery','gallery',''),('Media','Media','media','') on conflict(slug) do nothing;
with seeds(module_slug,name,title,slug,skill) as (values
('service','Buy','Buy','buy',null),('service','Sell','Sell','sell',null),('service','Install','Install','install',null),('service','Repair','Repair','repair',null),('service','Home Delivery','Home Delivery','home-delivery',null),
('product','Television (TV)','Television (TV)','television',null),('product','Mobile Phone','Mobile Phone','mobile-phone',null),('product','Satellite Dish','Satellite Dish','satellite-dish',null),('product','Security Camera','Security Camera','security-camera',null),
('workshop','Aynul TV Servicing Center','Aynul TV Servicing Center','aynul-tv-servicing-center',null),('workshop','Faruk Mobile Servicing Center','Faruk Mobile Servicing Center','faruk-mobile-servicing-center',null),('workshop','3B TECH HUB','3B TECH HUB','3b-tech-hub',null),
('technician','Aynul Haque','Aynul Haque','aynul-haque','TV, General Electricity'),('technician','Omor Faruk','Omor Faruk','omor-faruk','Phone, General Electricity'),('technician','Roni Mia','Roni Mia','roni-mia',null))
insert into public.content(name,title,slug,skill,allowed_regions,allowed_roles)
select name,title,slug,skill,array['GLOBAL','BD','SA']::text[],array['Owner','Visitor']::text[] from seeds on conflict(slug) do nothing;
insert into public.relation(source_module_id,target_content_id)
select m.id,c.id from public.module m join public.content c on
(m.slug='service' and c.slug in('buy','sell','install','repair','home-delivery')) or
(m.slug='product' and c.slug in('television','mobile-phone','satellite-dish','security-camera')) or
(m.slug='workshop' and c.slug in('aynul-tv-servicing-center','faruk-mobile-servicing-center','3b-tech-hub')) or
(m.slug='technician' and c.slug in('aynul-haque','omor-faruk','roni-mia')) on conflict do nothing;

insert into public.style(name,title,slug,description,style_values)
values('Standard Style','Standard Style','standard-style','Central website-wide style contract.',
'{"sizeScale":["small","medium","large"],"layoutProperties":["width","height","size","position","display","alignment","direction","float","overflow"],"visualProperties":["background","font","icon","radius","shadow","opacity","visibility","filter","gradient","pattern","decoration"],"effects":["animation","transition","transform","hover","active","cursor","zIndex"],"designApproaches":["neumorphism","skeuomorphism","flat-design","material-design","minimalism"],"appearanceVariants":["outline","filled","solid","dashed","dotted"],"zIndex":{"base":0,"floating":10,"menu":20,"notification":30,"modal":40},"disabledOpacity":0.55}'::jsonb) on conflict(slug) do nothing;
insert into public.website_info(name,title,slug,description,website_intro,page_title,default_region,default_language,default_theme,color_mode)
select '3B TECH HUB','3B TECH HUB','3b-tech-hub','',null,'3B TECH HUB','GLOBAL','en','classic','system'
where not exists(select 1 from public.website_info);

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('photos','photos',false,5242880,array['image/jpeg','image/png','image/webp','image/gif']),('videos','videos',false,10485760,array['video/mp4','video/webm']),('icons','icons',false,2097152,array['image/svg+xml'])
on conflict(id) do update set public=false,file_size_limit=excluded.file_size_limit,allowed_mime_types=excluded.allowed_mime_types;
create policy photo_storage_read on storage.objects for select to anon,authenticated using(bucket_id='photos' and exists(select 1 from public.photo p where p.file_path=name and private.can_view_content(p.content_id)));
create policy video_storage_read on storage.objects for select to anon,authenticated using(bucket_id='videos' and exists(select 1 from public.video v where v.file_path=name and private.can_view_content(v.content_id)));
create policy icon_storage_read on storage.objects for select to anon,authenticated using(bucket_id='icons' and exists(select 1 from public.icon i where i.file_path=name));
create policy photo_storage_insert on storage.objects for insert to authenticated with check(bucket_id='photos' and private.has_permission('photo.create'));
create policy photo_storage_update on storage.objects for update to authenticated using(bucket_id='photos' and private.has_permission('photo.update')) with check(bucket_id='photos' and private.has_permission('photo.update'));
create policy photo_storage_delete on storage.objects for delete to authenticated using(bucket_id='photos' and private.has_permission('photo.delete'));
create policy video_storage_insert on storage.objects for insert to authenticated with check(bucket_id='videos' and private.has_permission('video.create'));
create policy video_storage_update on storage.objects for update to authenticated using(bucket_id='videos' and private.has_permission('video.update')) with check(bucket_id='videos' and private.has_permission('video.update'));
create policy video_storage_delete on storage.objects for delete to authenticated using(bucket_id='videos' and private.has_permission('video.delete'));
create policy icon_storage_insert on storage.objects for insert to authenticated with check(bucket_id='icons' and private.has_permission('icon.create'));
create policy icon_storage_update on storage.objects for update to authenticated using(bucket_id='icons' and private.has_permission('icon.update')) with check(bucket_id='icons' and private.has_permission('icon.update'));
create policy icon_storage_delete on storage.objects for delete to authenticated using(bucket_id='icons' and private.has_permission('icon.delete'));

do $$ declare existing_job bigint; begin select jobid into existing_job from cron.job where jobname='3b-tech-hub-prune-activities'; if existing_job is not null then perform cron.unschedule(existing_job); end if; perform cron.schedule('3b-tech-hub-prune-activities','0 3 * * *','delete from public.activity where created_at < now() - interval ''30 days'''); end $$;
