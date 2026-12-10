
create index if not exists activity_actor_id_idx on public.activity(actor_id);
create index if not exists content_created_by_idx on public.content(created_by);
create index if not exists content_icon_id_idx on public.content(icon_id);
create index if not exists module_icon_id_idx on public.module(icon_id);
create index if not exists region_parent_code_idx on public.region(parent_code);
create index if not exists region_default_language_code_idx on public.region(default_language_code);
create index if not exists relation_created_by_idx on public.relation(created_by);
create index if not exists role_permission_permission_id_idx on public.role_permission(permission_id);
create index if not exists user_role_assigned_by_idx on public.user_role(assigned_by);
create index if not exists user_role_role_id_idx on public.user_role(role_id);
create index if not exists website_info_default_language_idx on public.website_info(default_language);
create index if not exists website_info_default_region_idx on public.website_info(default_region);
create index if not exists website_info_default_theme_idx on public.website_info(default_theme);

create policy activity_insert_self on public.activity for insert to authenticated
with check(actor_id=(select auth.uid()));
grant insert on public.activity to authenticated;

create or replace function private.current_app_role()
returns text language plpgsql stable security definer set search_path=''
as $$
declare current_user_id uuid;
begin
  current_user_id := (select auth.uid());
  if current_user_id is null then return 'Visitor'; end if;
  return coalesce((
    select r.name from public.user_role ur
    join public.role r on r.id=ur.role_id
    where ur.user_id=current_user_id
    order by case r.name when 'Owner' then 0 when 'Admin' then 1 when 'Member' then 2 else 3 end
    limit 1
  ),'Visitor');
end;
$$;

create or replace function private.can_view_content(target_id uuid)
returns boolean language plpgsql stable security definer set search_path=''
as $$
declare viewer_role text;
begin
  if target_id is null then return false; end if;
  if (select auth.uid()) is null then viewer_role:='Visitor';
  else viewer_role:=private.current_app_role();
  end if;
  return exists(
    select 1 from public.content c
    where c.id=target_id
      and c.allowed_roles @> array[viewer_role]::text[]
      and (
        c.allowed_regions @> array['GLOBAL']::text[]
        or c.allowed_regions @> array[private.current_app_region()]::text[]
      )
  );
end;
$$;

create or replace function private.prevent_owner_assignment()
returns trigger language plpgsql set search_path=''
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

create or replace function private.prevent_owner_permission_changes()
returns trigger language plpgsql set search_path=''
as $$
declare owner_role_id uuid; target_role_id uuid;
begin
  select id into owner_role_id from public.role where name='Owner';
  if tg_op='DELETE' then target_role_id:=old.role_id; else target_role_id:=new.role_id; end if;
  if target_role_id=owner_role_id then raise exception 'The permanent Owner permission set cannot be changed'; end if;
  if tg_op='DELETE' then return old; end if;
  return new;
end;
$$;

create or replace function private.log_activity()
returns trigger language plpgsql set search_path=''
as $$
declare rid uuid; label text; op text;
begin
  if tg_op='DELETE' then
    rid:=old.id;
    label:=coalesce(to_jsonb(old)->>'title',to_jsonb(old)->>'name',to_jsonb(old)->>'slug',rid::text);
    op:='delete';
  else
    rid:=new.id;
    label:=coalesce(to_jsonb(new)->>'title',to_jsonb(new)->>'name',to_jsonb(new)->>'slug',rid::text);
    op:=lower(tg_op);
  end if;
  insert into public.activity(actor_id,action,entity,entity_id,summary)
  values((select auth.uid()),op,tg_table_name,rid,initcap(op)||' '||tg_table_name||': '||label);
  if tg_op='DELETE' then return old; end if;
  return new;
end;
$$;

create or replace function private.log_activity_generic()
returns trigger language plpgsql set search_path=''
as $$
declare row_data jsonb; rid_text text; rid uuid; label text; op text;
begin
  if tg_op='DELETE' then row_data:=to_jsonb(old); op:='delete'; else row_data:=to_jsonb(new); op:=lower(tg_op); end if;
  rid_text:=coalesce(row_data->>'id',row_data->>'user_id',row_data->>'code',row_data->>'permission_key');
  if rid_text ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' then rid:=rid_text::uuid; else rid:=null; end if;
  label:=coalesce(row_data->>'title',row_data->>'name',row_data->>'code',row_data->>'permission_key',concat_ws(':',row_data->>'role_id',row_data->>'permission_id'),row_data->>'slug',rid_text,'record');
  insert into public.activity(actor_id,action,entity,entity_id,summary)
  values((select auth.uid()),op,tg_table_name,rid,initcap(op)||' '||tg_table_name||': '||label);
  if tg_op='DELETE' then return old; end if;
  return new;
end;
$$;

revoke all on function private.prevent_owner_assignment() from public,anon,authenticated;
revoke all on function private.prevent_owner_permission_changes() from public,anon,authenticated;
revoke all on function private.log_activity() from public,anon,authenticated;
revoke all on function private.log_activity_generic() from public,anon,authenticated;
