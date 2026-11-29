create or replace function private.validate_entity_reference(p_type text,p_id uuid)
returns boolean language plpgsql stable security definer set search_path to '' as $function$
declare v_exists boolean:=false;
begin
 case p_type
  when 'what_we_do' then execute 'select exists(select 1 from public.what_we_do where id=$1)' into v_exists using p_id;
  when 'related_products' then execute 'select exists(select 1 from public.related_products where id=$1)' into v_exists using p_id;
  when 'our_services' then execute 'select exists(select 1 from public.our_services where id=$1)' into v_exists using p_id;
  when 'our_products' then execute 'select exists(select 1 from public.our_products where id=$1)' into v_exists using p_id;
  when 'workshop' then execute 'select exists(select 1 from public.workshops where id=$1)' into v_exists using p_id;
  when 'technician' then execute 'select exists(select 1 from public.technicians where id=$1)' into v_exists using p_id;
  when 'contact' then execute 'select exists(select 1 from public.contacts where id=$1)' into v_exists using p_id;
  when 'media' then execute 'select exists(select 1 from public.media where id=$1)' into v_exists using p_id;
  else return false;
 end case;
 return coalesce(v_exists,false);
end $function$;

create or replace function private.can_view_public_content(p_entity_type text,p_entity_id uuid,p_region_slug text default 'global')
returns boolean language plpgsql stable security definer set search_path to '' as $function$
declare v_role text:=private.effective_role_name(); v_region_slug text:=lower(coalesce(nullif(p_region_slug,''),'global')); v_has_region_rules boolean;
begin
 if p_entity_type not in ('what_we_do','related_products','our_services','our_products','workshop','technician','contact','media') then return false; end if;
 if not private.has_permission('content.'||p_entity_type,'View') then return false; end if;
 if not exists(select 1 from public.content_role_visibility v join public.roles r on r.id=v.role_id where v.entity_type=p_entity_type and v.entity_id=p_entity_id and r.name=v_role) then return false; end if;
 if v_region_slug='global' then return true; end if;
 select exists(select 1 from public.content_region_visibility v where v.entity_type=p_entity_type and v.entity_id=p_entity_id) into v_has_region_rules;
 if not v_has_region_rules then return true; end if;
 return exists(select 1 from public.content_region_visibility v join public.regions g on g.id=v.region_id where v.entity_type=p_entity_type and v.entity_id=p_entity_id and (g.slug='global' or g.slug=v_region_slug));
end $function$;

create or replace function private.get_visible_content(p_region_slug text default 'global')
returns table(entity_type text,item jsonb) language sql stable security definer set search_path to '' as $function$
 select 'what_we_do'::text,to_jsonb(x) from public.what_we_do x where private.can_view_public_content('what_we_do',x.id,p_region_slug)
 union all select 'related_products'::text,to_jsonb(x) from public.related_products x where private.can_view_public_content('related_products',x.id,p_region_slug)
 union all select 'our_services'::text,to_jsonb(x) from public.our_services x where private.can_view_public_content('our_services',x.id,p_region_slug)
 union all select 'our_products'::text,to_jsonb(x) from public.our_products x where private.can_view_public_content('our_products',x.id,p_region_slug)
 union all select 'workshop'::text,to_jsonb(x) from public.workshops x where private.can_view_public_content('workshop',x.id,p_region_slug)
 union all select 'technician'::text,to_jsonb(x) from public.technicians x where private.can_view_public_content('technician',x.id,p_region_slug)
 union all select 'contact'::text,to_jsonb(x) from public.contacts x where private.can_view_public_content('contact',x.id,p_region_slug)
 union all select 'media'::text,to_jsonb(x) from public.media x where private.can_view_public_content('media',x.id,p_region_slug);
$function$;

create or replace function private.get_visible_content_record(p_entity_type text,p_entity_id uuid,p_region_slug text default 'global')
returns jsonb language plpgsql stable security definer set search_path to '' as $function$
declare v_item jsonb;
begin
 if not private.can_view_public_content(p_entity_type,p_entity_id,p_region_slug) then return null; end if;
 case p_entity_type
  when 'what_we_do' then select to_jsonb(x) into v_item from public.what_we_do x where x.id=p_entity_id;
  when 'related_products' then select to_jsonb(x) into v_item from public.related_products x where x.id=p_entity_id;
  when 'our_services' then select to_jsonb(x) into v_item from public.our_services x where x.id=p_entity_id;
  when 'our_products' then select to_jsonb(x) into v_item from public.our_products x where x.id=p_entity_id;
  when 'workshop' then select to_jsonb(x) into v_item from public.workshops x where x.id=p_entity_id;
  when 'technician' then select to_jsonb(x) into v_item from public.technicians x where x.id=p_entity_id;
  when 'contact' then select to_jsonb(x) into v_item from public.contacts x where x.id=p_entity_id;
  when 'media' then select to_jsonb(x) into v_item from public.media x where x.id=p_entity_id;
  else return null;
 end case;
 return v_item;
end $function$;

create or replace function private.get_visible_record_context(p_entity_type text,p_entity_id uuid,p_region_slug text default 'global')
returns jsonb language plpgsql stable security definer set search_path to '' as $function$
declare v_record jsonb; v_related jsonb;
begin
 if not private.can_view_public_content(p_entity_type,p_entity_id,p_region_slug) then return null; end if;
 v_record:=private.get_visible_content_record(p_entity_type,p_entity_id,p_region_slug);
 select coalesce(jsonb_agg(jsonb_build_object('entity_type',rel.other_type,'item',private.get_visible_content_record(rel.other_type,rel.other_id,p_region_slug)) order by rel.other_type),'[]'::jsonb)
 into v_related from (
  select case when r.source_type=p_entity_type and r.source_id=p_entity_id then r.target_type else r.source_type end other_type,
         case when r.source_type=p_entity_type and r.source_id=p_entity_id then r.target_id else r.source_id end other_id
  from public.relations r
  where (r.source_type=p_entity_type and r.source_id=p_entity_id) or (r.target_type=p_entity_type and r.target_id=p_entity_id)
 ) rel
 where private.get_visible_content_record(rel.other_type,rel.other_id,p_region_slug) is not null;
 return jsonb_build_object('record',v_record,'related',v_related);
end $function$;