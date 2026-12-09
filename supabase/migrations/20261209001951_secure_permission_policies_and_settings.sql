create schema if not exists private;
revoke all on schema private from public,anon;
grant usage on schema private to authenticated;
drop policy if exists profiles_read_self_or_admin on public.profiles;
drop policy if exists profiles_admin_manage on public.profiles;
drop policy if exists roles_manage on public.roles;
drop policy if exists permissions_manage on public.permissions;
drop policy if exists user_roles_read_self on public.user_roles;
drop policy if exists user_roles_manage on public.user_roles;
drop policy if exists role_permissions_manage on public.role_permissions;
drop policy if exists regions_manage on public.regions;
drop policy if exists configurations_manage on public.configurations;
drop policy if exists modules_authenticated_read on public.modules;
drop policy if exists modules_manage on public.modules;
drop policy if exists content_authenticated_read on public.content;
drop policy if exists content_insert on public.content;
drop policy if exists content_update on public.content;
drop policy if exists content_delete on public.content;
drop policy if exists media_authenticated_read on public.media;
drop policy if exists media_insert on public.media;
drop policy if exists media_update on public.media;
drop policy if exists media_delete on public.media;
drop policy if exists relations_authenticated_read on public.relations;
drop policy if exists relations_insert on public.relations;
drop policy if exists relations_update on public.relations;
drop policy if exists relations_delete on public.relations;
drop policy if exists settings_manage on public.site_settings;
drop policy if exists activity_read on public.activity_logs;
drop policy if exists "Authorized users upload media" on storage.objects;
drop policy if exists "Authorized users update media" on storage.objects;
drop policy if exists "Authorized users delete media" on storage.objects;
drop function if exists public.has_permission(text);
drop function if exists private.has_permission(text);
create function private.has_permission(required_permission text)
returns boolean language sql stable security definer set search_path=''
as $$
select exists(select 1 from public.user_roles ur join public.role_permissions rp on rp.role_id=ur.role_id
join public.permissions p on p.id=rp.permission_id where ur.user_id=(select auth.uid()) and p.permission_key=required_permission);
$$;
revoke all on function private.has_permission(text) from public,anon;
grant execute on function private.has_permission(text) to authenticated;
create policy profiles_read_self_or_admin on public.profiles for select to authenticated
using(id=(select auth.uid()) or private.has_permission('user.manage'));
create policy profiles_admin_manage on public.profiles for all to authenticated
using(private.has_permission('user.manage')) with check(private.has_permission('user.manage'));
create policy roles_manage on public.roles for all to authenticated
using(private.has_permission('role.manage') and not is_permanent) with check(private.has_permission('role.manage') and not is_permanent);
create policy permissions_manage on public.permissions for all to authenticated
using(private.has_permission('permission.manage')) with check(private.has_permission('permission.manage'));
create policy user_roles_read_self on public.user_roles for select to authenticated
using(user_id=(select auth.uid()) or private.has_permission('user.manage'));
create policy user_roles_manage on public.user_roles for all to authenticated
using(private.has_permission('user.manage')) with check(private.has_permission('user.manage'));
create policy role_permissions_manage on public.role_permissions for all to authenticated
using(private.has_permission('permission.manage')) with check(private.has_permission('permission.manage'));
create policy regions_manage on public.regions for all to authenticated
using(private.has_permission('config.manage') and not is_permanent) with check(private.has_permission('config.manage') and not is_permanent);
create policy configurations_manage on public.configurations for all to authenticated
using(private.has_permission('config.manage') and not is_permanent) with check(private.has_permission('config.manage') and not is_permanent);
create policy modules_authenticated_read on public.modules for select to authenticated
using(visibility='public' or private.has_permission('content.read') or created_by=(select auth.uid()));
create policy modules_manage on public.modules for all to authenticated
using(private.has_permission('module.manage') and not is_system) with check(private.has_permission('module.manage') and not is_system);
create policy content_authenticated_read on public.content for select to authenticated
using(visibility='public' or created_by=(select auth.uid()) or private.has_permission('content.read'));
create policy content_insert on public.content for insert to authenticated with check(private.has_permission('content.create'));
create policy content_update on public.content for update to authenticated
using(private.has_permission('content.update') or created_by=(select auth.uid()))
with check(private.has_permission('content.update') or created_by=(select auth.uid()));
create policy content_delete on public.content for delete to authenticated using(private.has_permission('content.delete'));
create policy media_authenticated_read on public.media for select to authenticated
using(visibility='public' or created_by=(select auth.uid()) or private.has_permission('media.manage'));
create policy media_insert on public.media for insert to authenticated
with check(private.has_permission('media.upload') or private.has_permission('media.manage'));
create policy media_update on public.media for update to authenticated
using(private.has_permission('media.manage') or created_by=(select auth.uid()))
with check(private.has_permission('media.manage') or created_by=(select auth.uid()));
create policy media_delete on public.media for delete to authenticated
using(private.has_permission('media.manage') or created_by=(select auth.uid()));
create policy relations_authenticated_read on public.relations for select to authenticated
using(private.has_permission('relation.manage') or exists(
select 1 from public.content a join public.content b on b.id=to_content_id
where a.id=from_content_id and ((a.visibility='public' and b.visibility='public') or a.created_by=(select auth.uid()) or b.created_by=(select auth.uid()))
));
create policy relations_insert on public.relations for insert to authenticated with check(private.has_permission('relation.manage'));
create policy relations_update on public.relations for update to authenticated
using(private.has_permission('relation.manage')) with check(private.has_permission('relation.manage'));
create policy relations_delete on public.relations for delete to authenticated using(private.has_permission('relation.manage'));
create policy settings_manage on public.site_settings for all to authenticated
using(private.has_permission('setting.manage')) with check(private.has_permission('setting.manage'));
create policy activity_read on public.activity_logs for select to authenticated
using(actor_id=(select auth.uid()) or private.has_permission('activity.read'));
create policy "Authorized users upload media" on storage.objects for insert to authenticated with check(
(bucket_id='media' and (private.has_permission('media.upload') or private.has_permission('media.manage')))
or (bucket_id='icons' and private.has_permission('customization.manage')));
create policy "Authorized users update media" on storage.objects for update to authenticated
using((bucket_id='media' and private.has_permission('media.manage')) or (bucket_id='icons' and private.has_permission('customization.manage')))
with check((bucket_id='media' and private.has_permission('media.manage')) or (bucket_id='icons' and private.has_permission('customization.manage')));
create policy "Authorized users delete media" on storage.objects for delete to authenticated
using((bucket_id='media' and private.has_permission('media.manage')) or (bucket_id='icons' and private.has_permission('customization.manage')));
update public.site_settings set is_permanent=false where setting_key in ('website_title','page_title','navigation');
