-- Region visibility is managed through Relation records, not content-table relation columns.
create or replace function private.is_region_visible(
  p_module text,
  p_record_id uuid,
  p_region_slug text default 'global'
)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select
    coalesce(nullif(p_region_slug,''),'global')='global'
    or not exists (
      select 1 from public."Relation" r
      where r.source_module=p_module
        and r.source_id=p_record_id
        and r.target_module='Region'
        and r.relation_type='Region'
    )
    or exists (
      select 1
      from public."Relation" r
      join public."Region" region on region.id=r.target_id
      where r.source_module=p_module
        and r.source_id=p_record_id
        and r.target_module='Region'
        and r.relation_type='Region'
        and region.slug in ('global',coalesce(nullif(p_region_slug,''),'global'))
    );
$$;

create or replace function private.get_visible_content(p_region_slug text default 'global')
returns table(entity_type text,item jsonb)
language sql
stable
security definer
set search_path = ''
as $$
  select 'service'::text,to_jsonb(x) from public."Service Category" x
    where private.is_region_visible('Service Category',x.id,p_region_slug)
  union all
  select 'product'::text,to_jsonb(x) from public."Product" x
    where private.is_region_visible('Product',x.id,p_region_slug)
  union all
  select 'workshop'::text,to_jsonb(x) from public."Workshop" x
    where private.is_region_visible('Workshop',x.id,p_region_slug)
  union all
  select 'technician'::text,to_jsonb(x) from public."Technician" x
    where private.is_region_visible('Technician',x.id,p_region_slug)
  union all
  select 'gallery'::text,to_jsonb(x) from public."Gallery" x
    where private.is_region_visible('Gallery',x.id,p_region_slug);
$$;

create or replace function private.get_visible_content_record(
  p_entity_type text,
  p_entity_id uuid,
  p_region_slug text default 'global'
)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare v_item jsonb; v_module text;
begin
  case p_entity_type
    when 'service' then v_module:='Service Category';
    when 'product' then v_module:='Product';
    when 'workshop' then v_module:='Workshop';
    when 'technician' then v_module:='Technician';
    when 'gallery' then v_module:='Gallery';
    when 'icon' then v_module:='Icon';
    when 'photo' then v_module:='Photo';
    when 'video' then v_module:='Video';
    when 'product_category' then v_module:='Product Category';
    else return null;
  end case;

  if not private.is_region_visible(v_module,p_entity_id,p_region_slug) then
    return null;
  end if;

  case p_entity_type
    when 'service' then select to_jsonb(x) into v_item from public."Service Category" x where x.id=p_entity_id;
    when 'product' then select to_jsonb(x) into v_item from public."Product" x where x.id=p_entity_id;
    when 'workshop' then select to_jsonb(x) into v_item from public."Workshop" x where x.id=p_entity_id;
    when 'technician' then select to_jsonb(x) into v_item from public."Technician" x where x.id=p_entity_id;
    when 'gallery' then select to_jsonb(x) into v_item from public."Gallery" x where x.id=p_entity_id;
    when 'icon' then select to_jsonb(x) into v_item from public."Icon" x where x.id=p_entity_id;
    when 'photo' then select to_jsonb(x) into v_item from public."Photo" x where x.id=p_entity_id;
    when 'video' then select to_jsonb(x) into v_item from public."Video" x where x.id=p_entity_id;
    when 'product_category' then select to_jsonb(x) into v_item from public."Product Category" x where x.id=p_entity_id;
  end case;
  return v_item;
end;
$$;

drop policy if exists relation_public_read on public."Relation";
create policy relation_public_read
on public."Relation"
for select
to anon, authenticated
using (
  private.current_user_is_admin_or_owner()
  or (
    source_module in ('Service Category','Product Category','Product','Workshop','Technician','Gallery')
    and target_module in ('Service Category','Product Category','Product','Workshop','Technician','Gallery','Icon','Region')
  )
);
