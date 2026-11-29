create table public.relation_display_configs(
 source_type text not null check(source_type=any(array['what_we_do','related_products','our_services','our_products','workshop','technician','contact','media']::text[])),
 source_id uuid not null,
 target_type text not null check(target_type=any(array['what_we_do','related_products','our_services','our_products','workshop','technician','contact','media']::text[])),
 display_fields text[] not null default '{}',
 display_order integer not null default 0 check(display_order>=0),
 is_visible boolean not null default true,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 primary key(source_type,source_id,target_type),
 check(source_type<>target_type)
);

create function private.validate_relation_display_config()
returns trigger language plpgsql security definer set search_path to '' as $function$
declare v_allowed boolean:=false;
begin
 if not private.validate_entity_reference(new.source_type,new.source_id)
   or not private.validate_entity_reference(new.target_type,new.source_id) then
  null;
 end if;
 if not private.validate_entity_reference(new.source_type,new.source_id) then
  raise exception 'Relation display configuration source does not exist.';
 end if;
 case new.source_type
  when 'what_we_do' then v_allowed:=new.target_type=any(array['related_products','our_services','media']);
  when 'related_products' then v_allowed:=new.target_type=any(array['what_we_do','our_services','our_products','workshop','media']);
  when 'our_services' then v_allowed:=new.target_type=any(array['what_we_do','related_products','our_products','workshop','technician','media']);
  when 'our_products' then v_allowed:=new.target_type=any(array['related_products','our_services','workshop','media']);
  when 'workshop' then v_allowed:=new.target_type=any(array['related_products','our_services','our_products','technician','contact','media']);
  when 'technician' then v_allowed:=new.target_type=any(array['our_services','workshop','media']);
  when 'contact' then v_allowed:=new.target_type='workshop';
  when 'media' then v_allowed:=new.target_type=any(array['what_we_do','related_products','our_services','our_products','workshop','technician']);
 end case;
 if not v_allowed then raise exception 'This cross-module relation is not allowed.'; end if;
 return new;
end $function$;

create trigger relation_display_configs_validate before insert or update on public.relation_display_configs
for each row execute function private.validate_relation_display_config();
create trigger relation_display_configs_touch_updated_at before update on public.relation_display_configs
for each row execute function private.touch_updated_at();

alter table public.relation_display_configs enable row level security;
create policy relation_display_configs_read on public.relation_display_configs for select to authenticated
 using(private.has_permission('content.relation','View'));
create policy relation_display_configs_insert on public.relation_display_configs for insert to authenticated
 with check(private.has_permission('content.relation','Create'));
create policy relation_display_configs_update on public.relation_display_configs for update to authenticated
 using(private.has_permission('content.relation','Update'))
 with check(private.has_permission('content.relation','Update'));
create policy relation_display_configs_delete on public.relation_display_configs for delete to authenticated
 using(private.has_permission('content.relation','Delete'));
grant select,insert,update,delete on public.relation_display_configs to authenticated;

create or replace function private.get_visible_record_context(p_entity_type text,p_entity_id uuid,p_region_slug text default 'global')
returns jsonb language plpgsql stable security definer set search_path to '' as $function$
declare v_record jsonb; v_related jsonb; v_config jsonb;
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
 select coalesce(jsonb_agg(jsonb_build_object(
  'target_type',c.target_type,'display_fields',to_jsonb(c.display_fields),
  'display_order',c.display_order,'is_visible',c.is_visible
 ) order by c.display_order,c.target_type),'[]'::jsonb)
 into v_config from public.relation_display_configs c
 where c.source_type=p_entity_type and c.source_id=p_entity_id;
 return jsonb_build_object('record',v_record,'related',v_related,'relation_config',v_config);
end $function$;

revoke all on function private.validate_relation_display_config() from public;
revoke all on function private.get_visible_record_context(text,uuid,text) from public;
grant execute on function private.get_visible_record_context(text,uuid,text) to anon,authenticated;
