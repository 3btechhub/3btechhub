create or replace function private.prevent_referenced_entity_delete()
returns trigger language plpgsql security definer set search_path to '' as $function$
declare v_type text:=tg_argv[0];
begin
 if exists(select 1 from public.relations r where(r.source_type=v_type and r.source_id=old.id)or(r.target_type=v_type and r.target_id=old.id)) then
  raise exception 'Remove linked Relations before deleting this record.';
 end if;
 delete from public.relation_display_configs where source_type=v_type and source_id=old.id;
 delete from public.content_role_visibility where entity_type=v_type and entity_id=old.id;
 delete from public.content_region_visibility where entity_type=v_type and entity_id=old.id;
 return old;
end $function$;
