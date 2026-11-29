create or replace function private.has_permission(p_name text, p_action text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $function$
  select auth.uid() is not null
    and (
      private.effective_role_name() = 'Owner'
      or exists (
        select 1
        from public.role_permissions rp
        join public.roles r on r.id = rp.role_id
        join public.permissions p on p.id = rp.permission_id
        where r.name = private.effective_role_name()
          and p.name = p_name
          and p.action = p_action
      )
    );
$function$;

insert into public.role_permissions(role_id, permission_id)
select r.id, p.id
from public.roles r
cross join public.permissions p
where r.name = 'Owner'
on conflict (role_id, permission_id) do nothing;

revoke execute on function private.has_permission(text, text) from public, anon;
grant execute on function private.has_permission(text, text) to authenticated, service_role;