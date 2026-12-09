create or replace function private.guard_owner_role_assignment()
returns trigger language plpgsql security definer set search_path=''
as $$
declare role_name text; account_email text; target_user uuid;
begin
 if tg_op='DELETE' then
  target_user:=old.user_id;
  select r.name into role_name from public.roles r where r.id=old.role_id;
 else
  target_user:=new.user_id;
  select r.name into role_name from public.roles r where r.id=new.role_id;
 end if;
 select lower(u.email) into account_email from auth.users u where u.id=target_user;
 if role_name='Owner' and account_email<>'3btechhub@gmail.com' then
  raise exception 'The permanent Owner role is reserved for the configured owner account.';
 end if;
 if tg_op='DELETE' and role_name='Owner' and account_email='3btechhub@gmail.com' then
  raise exception 'The permanent Owner assignment cannot be removed.';
 end if;
 if tg_op='DELETE' then return old; end if;
 return new;
end;
$$;
revoke all on function private.guard_owner_role_assignment() from public,anon,authenticated;
drop trigger if exists guard_owner_role_assignment on public.user_roles;
create trigger guard_owner_role_assignment before insert or update or delete on public.user_roles
for each row execute function private.guard_owner_role_assignment();
insert into public.profiles(id,email,name)
select u.id,lower(u.email),coalesce(u.raw_user_meta_data->>'name','') from auth.users u
on conflict(id) do nothing;
insert into public.user_roles(user_id,role_id)
select u.id,r.id from auth.users u
join public.roles r on r.name=case when lower(u.email)='3btechhub@gmail.com' then 'Owner' else 'Visitor' end
on conflict do nothing;
