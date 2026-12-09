drop policy if exists role_permissions_insert on public.role_permissions;
drop policy if exists role_permissions_update on public.role_permissions;
drop policy if exists role_permissions_delete on public.role_permissions;
create policy role_permissions_insert on public.role_permissions for insert to authenticated
with check (private.has_permission('permission.manage') and exists(select 1 from public.roles r where r.id=role_id and r.name<>'Owner'));
create policy role_permissions_update on public.role_permissions for update to authenticated
using (private.has_permission('permission.manage') and exists(select 1 from public.roles r where r.id=role_id and r.name<>'Owner'))
with check (private.has_permission('permission.manage') and exists(select 1 from public.roles r where r.id=role_id and r.name<>'Owner'));
create policy role_permissions_delete on public.role_permissions for delete to authenticated
using (private.has_permission('permission.manage') and exists(select 1 from public.roles r where r.id=role_id and r.name<>'Owner'));
