
create unique index photo_external_url_unique on public.photo(external_url) where external_url is not null;
create unique index video_external_url_unique on public.video(external_url) where external_url is not null;
create unique index website_info_singleton_unique on public.website_info((true));

create or replace function private.enforce_content_visibility()
returns trigger language plpgsql set search_path=''
as $$
begin
  new.allowed_regions:=array(select distinct x from unnest(coalesce(new.allowed_regions,array[]::text[])||array['GLOBAL']::text[]) x);
  new.allowed_roles:=array(select distinct x from unnest(coalesce(new.allowed_roles,array[]::text[])||array['Owner']::text[]) x);
  if exists(select 1 from unnest(new.allowed_regions) x where not exists(select 1 from public.region r where r.code=x)) then
    raise exception 'Content contains an unknown Region';
  end if;
  if exists(select 1 from unnest(new.allowed_roles) x where not exists(select 1 from public.role r where r.name=x)) then
    raise exception 'Content contains an unknown Role';
  end if;
  return new;
end;
$$;

create or replace function private.log_activity_generic()
returns trigger language plpgsql security definer set search_path=''
as $$
declare row_data jsonb; rid_text text; rid uuid; label text; op text;
begin
  if tg_op='DELETE' then row_data:=to_jsonb(old); op:='delete'; else row_data:=to_jsonb(new); op:=lower(tg_op); end if;
  rid_text:=coalesce(row_data->>'id',row_data->>'user_id',row_data->>'code',row_data->>'permission_key');
  if rid_text ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' then rid:=rid_text::uuid; else rid:=null; end if;
  label:=coalesce(row_data->>'title',row_data->>'name',row_data->>'code',row_data->>'permission_key',
    concat_ws(':',row_data->>'role_id',row_data->>'permission_id'),row_data->>'slug',rid_text,'record');
  insert into public.activity(actor_id,action,entity,entity_id,summary)
  values((select auth.uid()),op,tg_table_name,rid,initcap(op)||' '||tg_table_name||': '||label);
  if tg_op='DELETE' then return old; end if;
  return new;
end;
$$;
