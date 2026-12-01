begin;
delete from public.role_permissions where permission_id in (select id from public.permissions where name in ('customizations','preferences'));
delete from public.permissions where name in ('customizations','preferences');
drop table public.customizations;
drop table public.preferences;

update public.permissions set name='audit' where name='audits';
update public.permissions set name='setting' where name='settings';
update public.permissions set name='region' where name='regions';
update public.permissions set name='role' where name='roles';
update public.permissions set name='permission' where name='permissions';
update public.permissions set name='user' where name='users';

insert into public.permissions(name,action)
select module,action from (values
 ('language','View'),('language','Create'),('language','Update'),('language','Delete'),
 ('theme','View'),('theme','Create'),('theme','Update'),('theme','Delete')
) as items(module,action) on conflict do nothing;
insert into public.role_permissions(role_id,permission_id)
select r.id,p.id from public.roles r cross join public.permissions p
where r.name='Admin' and p.name in ('language','theme') on conflict do nothing;

alter policy audits_read on public.audits using (private.has_permission('audit','View'));
alter policy regions_insert on public.regions with check (private.has_permission('region','Create'));
alter policy regions_update on public.regions using (private.has_permission('region','Update')) with check (private.has_permission('region','Update'));
alter policy regions_delete on public.regions using (private.has_permission('region','Delete'));
alter policy roles_read on public.roles using (
 (id=(select profiles.role_id from public.profiles where profiles.id=(select auth.uid() as uid)))
 or private.has_permission('role','View')
);
alter policy roles_owner_insert on public.roles with check (private.has_permission('role','Create'));
alter policy roles_owner_update on public.roles using (private.has_permission('role','Update')) with check (private.has_permission('role','Update'));
alter policy roles_owner_delete on public.roles using (private.has_permission('role','Delete'));
alter policy permissions_read on public.permissions using (private.has_permission('permission','View'));
alter policy permissions_owner_insert on public.permissions with check (private.has_permission('permission','Create'));
alter policy permissions_owner_update on public.permissions using (private.has_permission('permission','Update')) with check (private.has_permission('permission','Update'));
alter policy permissions_owner_delete on public.permissions using (private.has_permission('permission','Delete'));
alter policy role_permissions_read on public.role_permissions using (private.has_permission('role','View'));
alter policy role_permissions_owner_insert on public.role_permissions with check (private.has_permission('permission','Assign'));
alter policy role_permissions_owner_delete on public.role_permissions using (private.has_permission('permission','Assign'));
alter policy profiles_read on public.profiles using ((id=(select auth.uid() as uid)) or private.has_permission('user','View'));
alter policy profiles_update on public.profiles using ((id=(select auth.uid() as uid)) or private.has_permission('user','Update'))
 with check ((id=(select auth.uid() as uid)) or private.has_permission('user','Update'));
alter policy settings_delete on public.settings using (private.has_permission('setting','ManageSecurity'));
alter policy settings_insert on public.settings with check (((not is_sensitive) and private.has_permission('setting','Update')) or private.has_permission('setting','ManageSecurity'));
alter policy settings_read on public.settings using (((not is_sensitive) and private.has_permission('setting','View')) or private.effective_role_name()='Owner');
alter policy settings_update on public.settings using (((not is_sensitive) and private.has_permission('setting','Update')) or private.has_permission('setting','ManageSecurity'))
 with check (((not is_sensitive) and private.has_permission('setting','Update')) or private.has_permission('setting','ManageSecurity'));
commit;