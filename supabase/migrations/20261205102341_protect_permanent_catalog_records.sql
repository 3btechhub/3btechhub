-- Replace dependencies on the removed private.system_config table with the fixed permanent Owner identity.
create or replace function private.guard_auth_owner_identity()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  fixed_owner_id constant uuid := '0074818e-942d-4752-ada2-01a11e291ff4';
  fixed_owner_email constant text := '3btechhub@gmail.com';
begin
  if tg_op = 'DELETE' then
    if old.id = fixed_owner_id or lower(btrim(coalesce(old.email,''))) = fixed_owner_email then
      raise exception 'The permanent Owner identity cannot be deleted.';
    end if;
    return old;
  end if;

  if (old.id = fixed_owner_id or lower(btrim(coalesce(old.email,''))) = fixed_owner_email)
     and lower(btrim(coalesce(new.email,''))) <> fixed_owner_email then
    raise exception 'The permanent Owner email cannot be changed.';
  end if;

  if new.id <> fixed_owner_id and lower(btrim(coalesce(new.email,''))) = fixed_owner_email then
    raise exception 'The permanent Owner email is reserved.';
  end if;
  return new;
end;
$$;

create or replace function private.guard_profile_changes()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  fixed_owner_id constant uuid := '0074818e-942d-4752-ada2-01a11e291ff4';
  v_owner_role uuid;
  v_current_role text;
  v_new_role text;
begin
  if current_setting('app.owner_bootstrap',true)='on' then
    return new;
  end if;

  if old.id=fixed_owner_id then
    if new.name is distinct from old.name
       or new.email is distinct from old.email
       or new.role_id is distinct from old.role_id
       or new.region_id is distinct from old.region_id
       or new.status is distinct from old.status
       or new.created_at is distinct from old.created_at then
      raise exception 'The permanent Owner identity is immutable.';
    end if;
    return new;
  end if;

  select id into v_owner_role from public."Role" where name='Owner';
  if new.role_id=v_owner_role and old.role_id<>v_owner_role then
    raise exception 'Owner role cannot be assigned or transferred.';
  end if;
  if new.email is distinct from old.email then
    raise exception 'Change account email through the authenticated account flow.';
  end if;

  if current_setting('request.jwt.claim.role',true)='service_role' then
    return new;
  end if;

  v_current_role:=private.effective_role_name();
  select name into v_new_role from public."Role" where id=new.role_id;

  if auth.uid()=old.id then
    if new.role_id is distinct from old.role_id
       or new.status is distinct from old.status
       or new.region_id is distinct from old.region_id then
      raise exception 'Users may update only their own permitted profile fields.';
    end if;
  elsif v_current_role='Admin' then
    if new.role_id is distinct from old.role_id and v_new_role<>'Member' then
      raise exception 'Admin may assign Member role only.';
    end if;
  elsif v_current_role<>'Owner' then
    raise exception 'Not authorized to update this profile.';
  end if;
  return new;
end;
$$;

create or replace function private.promote_verified_owner(
  p_user_id uuid,
  p_email text,
  p_confirmed_at timestamptz
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  fixed_owner_id constant uuid := '0074818e-942d-4752-ada2-01a11e291ff4';
  v_owner_role uuid;
begin
  if p_confirmed_at is null
     or p_user_id <> fixed_owner_id
     or lower(btrim(coalesce(p_email,''))) <> '3btechhub@gmail.com' then
    return;
  end if;
  select id into v_owner_role from public."Role" where name='Owner';
  if v_owner_role is null then
    raise exception 'Permanent Owner role is missing.';
  end if;
  perform set_config('app.owner_bootstrap','on',true);
  update public."User"
  set role_id=v_owner_role,status='active',updated_at=now()
  where id=p_user_id;
  perform set_config('app.owner_bootstrap','off',true);
end;
$$;

create or replace function public.is_reserved_owner_email(p_email text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select lower(btrim(coalesce(p_email,''))) = '3btechhub@gmail.com';
$$;

-- The Global Region and English Language are permanent catalog records.
create or replace function private.protect_permanent_region_language()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if tg_table_name='Region' and old.slug='global' then
    if tg_op='DELETE' then
      raise exception 'The permanent Global Region cannot be deleted.';
    end if;
    if new.slug is distinct from old.slug or new.name is distinct from old.name then
      raise exception 'The permanent Global Region identity cannot be changed.';
    end if;
  end if;

  if tg_table_name='Language' and (old.code='en' or lower(old.name)='english') then
    if tg_op='DELETE' then
      raise exception 'The permanent English Language cannot be deleted.';
    end if;
    if new.code is distinct from old.code or new.name is distinct from old.name then
      raise exception 'The permanent English Language identity cannot be changed.';
    end if;
  end if;
  return case when tg_op='DELETE' then old else new end;
end;
$$;

drop trigger if exists protect_permanent_region on public."Region";
create trigger protect_permanent_region
before update or delete on public."Region"
for each row execute function private.protect_permanent_region_language();

drop trigger if exists protect_permanent_language on public."Language";
create trigger protect_permanent_language
before update or delete on public."Language"
for each row execute function private.protect_permanent_region_language();
