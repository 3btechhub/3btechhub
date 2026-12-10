
create or replace function private.prevent_owner_permission_changes()
returns trigger language plpgsql security definer set search_path=''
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
create trigger owner_permission_guard before insert or update or delete on public.role_permission
for each row execute function private.prevent_owner_permission_changes();

create or replace function private.log_activity_generic()
returns trigger language plpgsql security definer set search_path=''
as $$
declare row_data jsonb; rid_text text; rid uuid; label text; op text;
begin
  if tg_op='DELETE' then row_data:=to_jsonb(old); op:='delete'; else row_data:=to_jsonb(new); op:=lower(tg_op); end if;
  rid_text:=coalesce(row_data->>'id',row_data->>'user_id',row_data->>'code',row_data->>'permission_key');
  if rid_text ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' then rid:=rid_text::uuid; else rid:=null; end if;
  label:=coalesce(row_data->>'title',row_data->>'name',row_data->>'code',row_data->>'permission_key',row_data->>'slug',rid_text,'record');
  insert into public.activity(actor_id,action,entity,entity_id,summary)
  values((select auth.uid()),op,tg_table_name,rid,initcap(op)||' '||tg_table_name||': '||label);
  if tg_op='DELETE' then return old; end if;
  return new;
end;
$$;
revoke all on function private.log_activity_generic() from public,anon,authenticated;
create trigger role_activity after insert or update or delete on public.role for each row execute function private.log_activity_generic();
create trigger permission_activity after insert or update or delete on public.permission for each row execute function private.log_activity_generic();
create trigger user_role_activity after insert or update or delete on public.user_role for each row execute function private.log_activity_generic();
create trigger role_permission_activity after insert or update or delete on public.role_permission for each row execute function private.log_activity_generic();
create trigger region_activity after insert or update or delete on public.region for each row execute function private.log_activity_generic();
create trigger language_activity after insert or update or delete on public.language for each row execute function private.log_activity_generic();
create trigger theme_activity after insert or update or delete on public.theme for each row execute function private.log_activity_generic();
