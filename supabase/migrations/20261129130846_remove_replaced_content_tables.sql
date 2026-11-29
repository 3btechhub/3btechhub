create or replace function private.protect_dynamic_catalog_references()
returns trigger language plpgsql security definer set search_path to '' as $function$
begin
 if tg_table_name='roles' then
  if tg_op='UPDATE' and new.name is distinct from old.name then
   raise exception 'Role names are stable identifiers and cannot be changed';
  end if;
  if tg_op='DELETE' and exists(select 1 from public.content_role_visibility where role_id=old.id) then
   raise exception 'Role is used by content visibility and cannot be deleted';
  end if;
 elsif tg_table_name='regions' then
  if tg_op='UPDATE' and new.slug is distinct from old.slug then
   raise exception 'Region slugs are stable identifiers and cannot be changed';
  end if;
  if tg_op='DELETE' and exists(select 1 from public.content_region_visibility where region_id=old.id) then
   raise exception 'Region is used by content visibility and cannot be deleted';
  end if;
 end if;
 if tg_op='DELETE' then return old; else return new; end if;
end $function$;

drop table public.services;
drop table public.products;