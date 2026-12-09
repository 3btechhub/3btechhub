create extension if not exists pgcrypto;

create table public.profiles (
 id uuid primary key references auth.users(id) on delete cascade,
 email text not null unique,
 name text,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
create table public.roles (
 id uuid primary key default gen_random_uuid(),
 name text not null unique,
 is_permanent boolean not null default false,
 created_at timestamptz not null default now()
);
create table public.permissions (
 id uuid primary key default gen_random_uuid(),
 permission_key text not null unique,
 name text not null
);
create table public.user_roles (
 user_id uuid not null references auth.users(id) on delete cascade,
 role_id uuid not null references public.roles(id) on delete restrict,
 assigned_at timestamptz not null default now(),
 primary key(user_id,role_id)
);
create table public.role_permissions (
 role_id uuid not null references public.roles(id) on delete cascade,
 permission_id uuid not null references public.permissions(id) on delete cascade,
 primary key(role_id,permission_id)
);
create table public.regions (
 code text primary key,
 name text not null unique,
 is_permanent boolean not null default false
);
create table public.configurations (
 id uuid primary key default gen_random_uuid(),
 category text not null check(category in ('language','theme','color','direction')),
 value text not null,
 label text not null,
 is_default boolean not null default false,
 is_permanent boolean not null default false,
 unique(category,value)
);
create table public.modules (
 id uuid primary key default gen_random_uuid(),
 name text not null unique,
 slug text not null unique,
 description text,
 visibility text not null default 'public' check(visibility in ('public','private','draft')),
 is_system boolean not null default false,
 sort_order integer not null default 0,
 created_by uuid references auth.users(id) on delete set null,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
create table public.content (
 id uuid primary key default gen_random_uuid(),
 module_id uuid not null references public.modules(id) on delete cascade,
 name text not null,
 email text,
 title text,
 slug text not null,
 description text,
 visibility text not null default 'public' check(visibility in ('public','private','draft')),
 region_code text not null default 'GLOBAL' references public.regions(code) on update cascade on delete restrict,
 created_by uuid references auth.users(id) on delete set null,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 unique(module_id,slug)
);
create table public.media (
 id uuid primary key default gen_random_uuid(),
 module_id uuid references public.modules(id) on delete set null,
 content_id uuid references public.content(id) on delete set null,
 kind text not null check(kind in ('photo','video','icon')),
 name text not null,
 file_path text not null unique,
 mime_type text,
 visibility text not null default 'public' check(visibility in ('public','private','draft')),
 region_code text not null default 'GLOBAL' references public.regions(code) on update cascade on delete restrict,
 created_by uuid references auth.users(id) on delete set null,
 created_at timestamptz not null default now()
);
create table public.relations (
 id uuid primary key default gen_random_uuid(),
 from_content_id uuid not null references public.content(id) on delete cascade,
 to_content_id uuid not null references public.content(id) on delete cascade,
 relation_name text,
 created_by uuid references auth.users(id) on delete set null,
 created_at timestamptz not null default now(),
 check(from_content_id<>to_content_id),
 unique(from_content_id,to_content_id)
);
create table public.site_settings (
 setting_key text primary key,
 setting_value text,
 is_permanent boolean not null default false,
 updated_by uuid references auth.users(id) on delete set null,
 updated_at timestamptz not null default now()
);
create table public.activity_logs (
 id uuid primary key default gen_random_uuid(),
 actor_id uuid references auth.users(id) on delete set null,
 action text not null,
 entity text not null,
 entity_id uuid,
 summary text not null,
 created_at timestamptz not null default now()
);

create index content_module_region_visibility_idx on public.content(module_id,region_code,visibility);
create index media_content_idx on public.media(content_id);
create index relations_from_idx on public.relations(from_content_id);
create index relations_to_idx on public.relations(to_content_id);
create index activity_logs_created_idx on public.activity_logs(created_at desc);

create or replace function public.has_permission(required_permission text)
returns boolean language sql stable security invoker set search_path=''
as $$
 select exists(
  select 1 from public.user_roles ur
  join public.role_permissions rp on rp.role_id=ur.role_id
  join public.permissions p on p.id=rp.permission_id
  where ur.user_id=(select auth.uid()) and p.permission_key=required_permission
 );
$$;
create or replace function public.current_user_role()
returns text language sql stable security invoker set search_path=''
as $$
 select r.name from public.user_roles ur join public.roles r on r.id=ur.role_id
 where ur.user_id=(select auth.uid())
 order by case r.name when 'Owner' then 0 when 'Admin' then 1 when 'Member' then 2 else 3 end limit 1;
$$;
create or replace function public.set_updated_at()
returns trigger language plpgsql set search_path=''
as $$ begin new.updated_at=now(); return new; end; $$;
create trigger profiles_set_updated_at before update on public.profiles for each row execute function public.set_updated_at();
create trigger modules_set_updated_at before update on public.modules for each row execute function public.set_updated_at();
create trigger content_set_updated_at before update on public.content for each row execute function public.set_updated_at();

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path=''
as $$
declare assigned_role_id uuid;
begin
 insert into public.profiles(id,email,name) values(new.id,lower(new.email),coalesce(new.raw_user_meta_data->>'name',''))
 on conflict(id) do update set email=excluded.email;
 select id into assigned_role_id from public.roles
 where name=case when lower(new.email)='3btechhub@gmail.com' then 'Owner' else 'Visitor' end;
 if assigned_role_id is not null then
  insert into public.user_roles(user_id,role_id) values(new.id,assigned_role_id) on conflict do nothing;
 end if;
 return new;
end;
$$;
revoke all on function public.handle_new_user() from public,anon,authenticated;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

create or replace function public.log_content_activity()
returns trigger language plpgsql security definer set search_path=''
as $$
declare target_id uuid; target_name text; operation text;
begin
 if tg_op='DELETE' then target_id:=old.id;target_name:=old.name;operation:='delete';
 else target_id:=new.id;target_name:=new.name;operation:=lower(tg_op);end if;
 insert into public.activity_logs(actor_id,action,entity,entity_id,summary)
 values(auth.uid(),operation,tg_table_name,target_id,initcap(operation)||' '||tg_table_name||': '||target_name);
 if tg_op='DELETE' then return old; end if; return new;
end;
$$;
revoke all on function public.log_content_activity() from public,anon,authenticated;
create trigger content_activity after insert or update or delete on public.content for each row execute function public.log_content_activity();
create trigger modules_activity after insert or update or delete on public.modules for each row execute function public.log_content_activity();

alter table public.profiles enable row level security;
alter table public.roles enable row level security;
alter table public.permissions enable row level security;
alter table public.user_roles enable row level security;
alter table public.role_permissions enable row level security;
alter table public.regions enable row level security;
alter table public.configurations enable row level security;
alter table public.modules enable row level security;
alter table public.content enable row level security;
alter table public.media enable row level security;
alter table public.relations enable row level security;
alter table public.site_settings enable row level security;
alter table public.activity_logs enable row level security;

grant usage on schema public to anon,authenticated;
grant select on public.regions,public.configurations,public.modules,public.content,public.media,public.relations,public.site_settings to anon;
grant select,insert,update,delete on public.profiles,public.roles,public.permissions,public.user_roles,public.role_permissions,public.regions,public.configurations,public.modules,public.content,public.media,public.relations,public.site_settings,public.activity_logs to authenticated;
grant select on public.roles,public.permissions,public.user_roles,public.role_permissions to authenticated;
grant execute on function public.has_permission(text),public.current_user_role() to authenticated;

create policy profiles_read_self_or_admin on public.profiles for select to authenticated using(id=(select auth.uid()) or public.has_permission('user.manage'));
create policy profiles_update_self on public.profiles for update to authenticated using(id=(select auth.uid())) with check(id=(select auth.uid()));
create policy profiles_admin_manage on public.profiles for all to authenticated using(public.has_permission('user.manage')) with check(public.has_permission('user.manage'));
create policy roles_read_authenticated on public.roles for select to authenticated using(true);
create policy roles_manage on public.roles for all to authenticated using(public.has_permission('role.manage') and (not is_permanent or name in ('Owner','Visitor'))) with check(public.has_permission('role.manage'));
create policy permissions_read_authenticated on public.permissions for select to authenticated using(true);
create policy permissions_manage on public.permissions for all to authenticated using(public.has_permission('permission.manage')) with check(public.has_permission('permission.manage'));
create policy user_roles_read_self on public.user_roles for select to authenticated using(user_id=(select auth.uid()) or public.has_permission('user.manage'));
create policy user_roles_manage on public.user_roles for all to authenticated using(public.has_permission('user.manage')) with check(public.has_permission('user.manage'));
create policy role_permissions_read on public.role_permissions for select to authenticated using(true);
create policy role_permissions_manage on public.role_permissions for all to authenticated using(public.has_permission('permission.manage')) with check(public.has_permission('permission.manage'));
create policy regions_public_read on public.regions for select to anon,authenticated using(true);
create policy regions_manage on public.regions for all to authenticated using(public.has_permission('config.manage') and not is_permanent) with check(public.has_permission('config.manage'));
create policy configurations_public_read on public.configurations for select to anon,authenticated using(true);
create policy configurations_manage on public.configurations for all to authenticated using(public.has_permission('config.manage') and not is_permanent) with check(public.has_permission('config.manage'));
create policy modules_public_read on public.modules for select to anon using(visibility='public');
create policy modules_authenticated_read on public.modules for select to authenticated using(visibility='public' or public.has_permission('content.read') or created_by=(select auth.uid()));
create policy modules_manage on public.modules for all to authenticated using(public.has_permission('module.manage') and not is_system) with check(public.has_permission('module.manage'));
create policy content_public_read on public.content for select to anon using(visibility='public');
create policy content_authenticated_read on public.content for select to authenticated using(visibility='public' or created_by=(select auth.uid()) or public.has_permission('content.read'));
create policy content_insert on public.content for insert to authenticated with check(public.has_permission('content.create'));
create policy content_update on public.content for update to authenticated using(public.has_permission('content.update') or created_by=(select auth.uid())) with check(public.has_permission('content.update') or created_by=(select auth.uid()));
create policy content_delete on public.content for delete to authenticated using(public.has_permission('content.delete'));
create policy media_public_read on public.media for select to anon using(visibility='public');
create policy media_authenticated_read on public.media for select to authenticated using(visibility='public' or created_by=(select auth.uid()) or public.has_permission('media.manage'));
create policy media_insert on public.media for insert to authenticated with check(public.has_permission('media.upload') or public.has_permission('media.manage'));
create policy media_update on public.media for update to authenticated using(public.has_permission('media.manage') or created_by=(select auth.uid())) with check(public.has_permission('media.manage') or created_by=(select auth.uid()));
create policy media_delete on public.media for delete to authenticated using(public.has_permission('media.manage') or created_by=(select auth.uid()));
create policy relations_public_read on public.relations for select to anon using(
 exists(select 1 from public.content a where a.id=from_content_id and a.visibility='public')
 and exists(select 1 from public.content b where b.id=to_content_id and b.visibility='public')
);
create policy relations_authenticated_read on public.relations for select to authenticated using(public.has_permission('relation.manage') or exists(
 select 1 from public.content a join public.content b on b.id=to_content_id
 where a.id=from_content_id and ((a.visibility='public' and b.visibility='public') or a.created_by=(select auth.uid()) or b.created_by=(select auth.uid()))
));
create policy relations_insert on public.relations for insert to authenticated with check(public.has_permission('relation.manage'));
create policy relations_update on public.relations for update to authenticated using(public.has_permission('relation.manage')) with check(public.has_permission('relation.manage'));
create policy relations_delete on public.relations for delete to authenticated using(public.has_permission('relation.manage'));
create policy settings_public_read on public.site_settings for select to anon,authenticated using(true);
create policy settings_manage on public.site_settings for all to authenticated using(public.has_permission('setting.manage') and not is_permanent) with check(public.has_permission('setting.manage'));
create policy activity_read on public.activity_logs for select to authenticated using(actor_id=(select auth.uid()) or public.has_permission('activity.read'));

insert into public.roles(name,is_permanent) values('Owner',true),('Admin',false),('Member',false),('Visitor',true) on conflict(name) do nothing;
insert into public.permissions(permission_key,name) values
('module.manage','Manage Modules'),('content.read','Read All Content'),('content.create','Create Content'),('content.update','Update Content'),('content.delete','Delete Content'),
('media.upload','Upload Media'),('media.manage','Manage Media'),('relation.manage','Manage Relations'),('user.manage','Manage Users'),('role.manage','Manage Roles'),
('permission.manage','Manage Permissions'),('config.manage','Manage Preferences'),('setting.manage','Manage Website Settings'),('customization.manage','Manage Icons and Styles'),('activity.read','Read Recent Activities')
on conflict(permission_key) do nothing;
insert into public.role_permissions(role_id,permission_id)
select r.id,p.id from public.roles r cross join public.permissions p where r.name='Owner' on conflict do nothing;
insert into public.regions(code,name,is_permanent) values('GLOBAL','Global',true),('BD','Bangladesh',false),('SA','Saudi Arabia',false) on conflict(code) do nothing;
insert into public.configurations(category,value,label,is_default,is_permanent) values
('language','en','English',true,true),('language','bn','Bengali',false,false),('language','ar','Arabic',false,false),
('theme','classic','Classic',true,true),('theme','modern','Modern',false,false),('theme','future','Future',false,false),
('color','system','System',true,true),('color','light','Light',false,false),('color','dark','Dark',false,false),
('direction','ltr','LTR',true,true),('direction','rtl','RTL',false,false)
on conflict(category,value) do nothing;
insert into public.modules(name,slug,description,visibility,is_system,sort_order) values
('Service','service','Services and support offered by 3B TECH HUB.','public',true,1),
('Product','product','Products and product categories.','public',true,2),
('Workshop','workshop','Workshop and service-centre profiles.','public',true,3),
('Technician','technician','Technician profiles.','public',true,4),
('Gallery','gallery','Photo and video gallery.','public',true,5)
on conflict(name) do nothing;
insert into public.content(module_id,name,title,slug,visibility,region_code)
select m.id,v.name,v.name,v.slug,'public','GLOBAL'
from (values
('Service','Buy','buy'),('Service','Sell','sell'),('Service','Install','install'),('Service','Repair','repair'),('Service','Home Delivery','home-delivery'),
('Product','Television (TV)','television-tv'),('Product','Mobile Phone','mobile-phone'),('Product','Satellite Dish','satellite-dish'),('Product','Security Camera','security-camera'),
('Workshop','Aynul TV Servicing Center','aynul-tv-servicing-center'),('Workshop','Faruk Mobile Servicing Center','faruk-mobile-servicing-center'),('Workshop','3B TECH HUB','3b-tech-hub'),
('Technician','Aynul Haque','aynul-haque'),('Technician','Omor Faruk','omor-faruk'),('Technician','Roni Mia','roni-mia')
) as v(module_name,name,slug) join public.modules m on m.name=v.module_name
on conflict(module_id,slug) do nothing;
insert into public.site_settings(setting_key,setting_value,is_permanent) values
('website_title','3B TECH HUB',true),('website_intro','',false),('page_title','3B TECH HUB',true),('navigation','home,account,maintenance,navigation',true)
on conflict(setting_key) do nothing;
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values
('media','media',true,52428800,array['image/jpeg','image/png','image/webp','image/gif','video/mp4','video/webm']),
('icons','icons',true,2097152,array['image/svg+xml','image/png','image/webp'])
on conflict(id) do nothing;
create policy "Public can read public media files" on storage.objects for select to anon,authenticated using(bucket_id in ('media','icons'));
create policy "Authorized users upload media" on storage.objects for insert to authenticated with check(
 (bucket_id='media' and (public.has_permission('media.upload') or public.has_permission('media.manage')))
 or (bucket_id='icons' and public.has_permission('customization.manage'))
);
create policy "Authorized users update media" on storage.objects for update to authenticated
using((bucket_id='media' and public.has_permission('media.manage')) or (bucket_id='icons' and public.has_permission('customization.manage')))
with check((bucket_id='media' and public.has_permission('media.manage')) or (bucket_id='icons' and public.has_permission('customization.manage')));
create policy "Authorized users delete media" on storage.objects for delete to authenticated
using((bucket_id='media' and public.has_permission('media.manage')) or (bucket_id='icons' and public.has_permission('customization.manage')));
