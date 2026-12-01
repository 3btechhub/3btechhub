create or replace function public.replace_content_visibility(
 p_entity_type text,p_entity_id uuid,p_role_ids uuid[],p_region_ids uuid[]
) returns void
language plpgsql
set search_path to ''
as $function$
begin
 if not private.has_permission('content.visibility','Update') then
  raise exception 'Not authorized to change content visibility.';
 end if;
 if not private.validate_entity_reference(p_entity_type,p_entity_id) then
  raise exception 'Content record does not exist.';
 end if;
 delete from public.content_role_visibility where entity_type=p_entity_type and entity_id=p_entity_id;
 delete from public.content_region_visibility where entity_type=p_entity_type and entity_id=p_entity_id;
 if coalesce(cardinality(p_role_ids),0)=0 then
  insert into public.content_role_visibility(entity_type,entity_id,role_id)
  select p_entity_type,p_entity_id,r.id from public.roles r;
 else
  insert into public.content_role_visibility(entity_type,entity_id,role_id)
  select p_entity_type,p_entity_id,x from unnest(p_role_ids) x;
 end if;
 insert into public.content_region_visibility(entity_type,entity_id,region_id)
 select p_entity_type,p_entity_id,x from unnest(coalesce(p_region_ids,'{}'::uuid[])) x;
end
$function$;