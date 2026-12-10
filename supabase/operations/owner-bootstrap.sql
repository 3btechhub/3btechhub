-- One-time bootstrap for a fresh environment.
-- Set the Auth user UUID in the SQL editor before running:
-- select set_config('app.owner_user_id','<AUTH_USER_UUID>',false);

do $$
declare
  target_id uuid := nullif(current_setting('app.owner_user_id',true),'')::uuid;
  owner_id uuid;
  member_id uuid;
begin
  if target_id is null then
    raise exception 'Set app.owner_user_id to the intended Auth user UUID first.';
  end if;
  if not exists(select 1 from auth.users where id=target_id) then
    raise exception 'The selected Auth user does not exist.';
  end if;
  select id into owner_id from public.role where name='Owner';
  select id into member_id from public.role where name='Member';
  insert into public.profile(id,email,name)
    select id,lower(email),coalesce(raw_user_meta_data->>'name','3B TECH HUB')
    from auth.users where id=target_id
    on conflict(id) do update set email=excluded.email;
  delete from public.user_role where user_id=target_id and role_id=member_id;
  insert into public.user_role(user_id,role_id) values(target_id,owner_id)
    on conflict do nothing;
end $$;
