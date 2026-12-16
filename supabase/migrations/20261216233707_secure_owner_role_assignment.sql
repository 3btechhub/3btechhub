create or replace function private.prevent_owner_assignment()
returns trigger
language plpgsql
set search_path to ''
as $function$
declare
  owner_role_id uuid;
  visitor_role_id uuid;
  admin_role_id uuid;
  member_role_id uuid;
  fixed_owner_id constant uuid := '0074818e-942d-4752-ada2-01a11e291ff4';
begin
  select id into owner_role_id from public.role where name = 'Owner';
  select id into visitor_role_id from public.role where name = 'Visitor';
  select id into admin_role_id from public.role where name = 'Admin';
  select id into member_role_id from public.role where name = 'Member';

  if tg_op = 'DELETE' then
    if old.role_id = owner_role_id or old.user_id = fixed_owner_id then
      raise exception 'The permanent Owner assignment cannot be removed';
    end if;
    if (select auth.uid()) is not null then
      raise exception 'Role assignments must be changed through the Owner-only role operation';
    end if;
    return old;
  end if;

  if new.user_id = fixed_owner_id then
    raise exception 'The permanent Owner account cannot receive or change another role';
  end if;

  if new.role_id = owner_role_id or new.role_id = visitor_role_id then
    raise exception 'Owner and Visitor are system roles and cannot be assigned to an account';
  end if;

  if tg_op = 'INSERT' then
    if new.role_id = member_role_id and (select auth.uid()) is null then
      return new;
    end if;
    raise exception 'Member is assigned automatically during Sign Up; other assignments require the Owner operation';
  end if;

  if tg_op = 'UPDATE' then
    if old.user_id = fixed_owner_id or old.role_id = owner_role_id then
      raise exception 'The permanent Owner assignment cannot be changed';
    end if;
    if (select auth.uid()) is not null
       and private.current_app_role() = 'Owner'
       and old.user_id = new.user_id
       and old.role_id in (member_role_id, admin_role_id)
       and new.role_id in (member_role_id, admin_role_id) then
      return new;
    end if;
    raise exception 'Only the permanent Owner may change a Member/Admin assignment';
  end if;

  return new;
end;
$function$;

create or replace function public.assign_user_role(p_user_id uuid, p_role_id uuid)
returns void
language plpgsql
security definer
set search_path to ''
as $function$
declare
  actor_id uuid;
  target_role_name text;
  existing_role_name text;
  affected_rows integer;
  fixed_owner_id constant uuid := '0074818e-942d-4752-ada2-01a11e291ff4';
begin
  actor_id := (select auth.uid());
  if actor_id is null or private.current_app_role() <> 'Owner' then
    raise exception 'Only the permanent Owner may assign account roles' using errcode = '42501';
  end if;

  if p_user_id is null or p_role_id is null or p_user_id = fixed_owner_id then
    raise exception 'Invalid role assignment target' using errcode = '22023';
  end if;

  select name into target_role_name
  from public.role
  where id = p_role_id;

  if target_role_name not in ('Member', 'Admin') then
    raise exception 'Only Member and Admin are assignable account roles' using errcode = '22023';
  end if;

  select r.name into existing_role_name
  from public.user_role ur
  join public.role r on r.id = ur.role_id
  where ur.user_id = p_user_id
  order by case r.name when 'Owner' then 0 when 'Admin' then 1 when 'Member' then 2 else 3 end
  limit 1;

  if existing_role_name = 'Owner' then
    raise exception 'The permanent Owner assignment cannot be changed' using errcode = '42501';
  end if;
  if existing_role_name is null then
    raise exception 'Account has no automatic Member role assignment' using errcode = 'P0002';
  end if;
  if existing_role_name = target_role_name then
    return;
  end if;
  if existing_role_name not in ('Member', 'Admin') then
    raise exception 'Only Member/Admin accounts can be changed' using errcode = '42501';
  end if;

  update public.user_role
  set role_id = p_role_id, assigned_by = actor_id, assigned_at = now()
  where user_id = p_user_id
    and role_id = (select id from public.role where name = existing_role_name);

  get diagnostics affected_rows = row_count;
  if affected_rows <> 1 then
    raise exception 'Role assignment was not updated' using errcode = 'P0002';
  end if;
end;
$function$;

revoke all on function public.assign_user_role(uuid, uuid) from public;
revoke all on function public.assign_user_role(uuid, uuid) from anon;
grant execute on function public.assign_user_role(uuid, uuid) to authenticated;

drop policy if exists user_role_update on public.user_role;
create policy user_role_update on public.user_role
for update to authenticated
using (private.current_app_role() = 'Owner')
with check (private.current_app_role() = 'Owner');
