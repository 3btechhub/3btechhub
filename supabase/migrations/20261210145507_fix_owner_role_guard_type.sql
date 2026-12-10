
create or replace function private.prevent_owner_assignment()
returns trigger language plpgsql security definer set search_path=''
as $$
declare owner_role_id uuid; visitor_role_id uuid; target_role_name text;
begin
  if tg_op='DELETE' then
    select name into target_role_name from public.role where id=old.role_id;
    if target_role_name='Owner' then raise exception 'The permanent Owner assignment cannot be removed'; end if;
    return old;
  end if;
  select id into owner_role_id from public.role where name='Owner';
  select id into visitor_role_id from public.role where name='Visitor';
  if new.role_id=visitor_role_id then raise exception 'Visitor is a system role and cannot be assigned to an account'; end if;
  if new.role_id=owner_role_id then
    if (select auth.uid()) is not null and not private.has_permission('user.update') then
      raise exception 'Only the Owner can assign the Owner role';
    end if;
    if exists(select 1 from public.user_role ur where ur.role_id=owner_role_id and ur.user_id<>new.user_id) then
      raise exception 'Only one Owner account is allowed';
    end if;
  end if;
  return new;
end;
$$;
