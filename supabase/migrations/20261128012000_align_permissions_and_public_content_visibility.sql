-- Align permissions with the approved Notion matrix and enforce public-facing visibility
-- separately from elevated management reads inside Dashboard.

insert into public.permissions(name, action) values
  ('content.media', 'Upload'),
  ('roles', 'Assign'),
  ('users', 'Delete')
on conflict (name, action) do nothing;

insert into public.role_permissions(role_id, permission_id)
select role_record.id, permission_record.id
from public.roles role_record
cross join public.permissions permission_record
where role_record.name = 'Owner'
on conflict (role_id, permission_id) do nothing;

insert into public.role_permissions(role_id, permission_id)
select role_record.id, permission_record.id
from public.roles role_record
join public.permissions permission_record
  on permission_record.name = 'content.media'
 and permission_record.action = 'Upload'
where role_record.name = 'Admin'
on conflict (role_id, permission_id) do nothing;

delete from public.role_permissions mapping
using public.roles role_record, public.permissions permission_record
where mapping.role_id = role_record.id
  and mapping.permission_id = permission_record.id
  and role_record.name = 'Admin'
  and permission_record.name = 'regions'
  and permission_record.action in ('Create', 'Update', 'Delete');

create or replace function public.check_permission(p_name text, p_action text)
returns boolean language sql stable security invoker set search_path = ''
as $function$
  select private.has_permission(p_name, p_action);
$function$;

create or replace function private.can_view_public_content(
  p_entity_type text, p_entity_id uuid, p_region_slug text default 'global'
)
returns boolean language plpgsql stable security definer set search_path = ''
as $function$
declare
  v_role text := private.effective_role_name();
  v_region_id uuid;
  v_region_slug text := lower(coalesce(nullif(p_region_slug, ''), 'global'));
  v_has_region_rules boolean;
begin
  if p_entity_type not in ('service', 'product', 'workshop', 'technician', 'contact', 'media') then return false; end if;
  if not private.has_permission('content.' || p_entity_type, 'View') then return false; end if;

  -- A signed-in profile without a saved Region is limited to Global content.
  if auth.uid() is not null then
    select profile.region_id into v_region_id
      from public.profiles profile
     where profile.id = auth.uid() and profile.status = 'active';
    if v_region_id is null then
      v_region_slug := 'global';
    else
      select region_record.slug into v_region_slug
        from public.regions region_record where region_record.id = v_region_id;
    end if;
  end if;

  if not exists (
    select 1 from public.content_role_visibility visibility
    join public.roles role_record on role_record.id = visibility.role_id
    where visibility.entity_type = p_entity_type
      and visibility.entity_id = p_entity_id
      and role_record.name = v_role
  ) then return false; end if;

  select exists (
    select 1 from public.content_region_visibility visibility
    where visibility.entity_type = p_entity_type and visibility.entity_id = p_entity_id
  ) into v_has_region_rules;
  if not v_has_region_rules then return true; end if;

  return exists (
    select 1 from public.content_region_visibility visibility
    join public.regions region_record on region_record.id = visibility.region_id
    where visibility.entity_type = p_entity_type and visibility.entity_id = p_entity_id
      and (region_record.slug = 'global' or region_record.slug = v_region_slug)
  );
end
$function$;

create or replace function public.get_visible_content(p_region_slug text default 'global')
returns table(entity_type text, item jsonb)
language sql stable security invoker set search_path = ''
as $function$
  select 'service'::text, to_jsonb(entity_row) from public.services entity_row
   where private.can_view_public_content('service', entity_row.id, p_region_slug)
  union all
  select 'product'::text, to_jsonb(entity_row) from public.products entity_row
   where private.can_view_public_content('product', entity_row.id, p_region_slug)
  union all
  select 'workshop'::text, to_jsonb(entity_row) from public.workshops entity_row
   where private.can_view_public_content('workshop', entity_row.id, p_region_slug)
  union all
  select 'technician'::text, to_jsonb(entity_row) from public.technicians entity_row
   where private.can_view_public_content('technician', entity_row.id, p_region_slug)
  union all
  select 'contact'::text, to_jsonb(entity_row) from public.contacts entity_row
   where private.can_view_public_content('contact', entity_row.id, p_region_slug)
  union all
  select 'media'::text, to_jsonb(entity_row) from public.media entity_row
   where private.can_view_public_content('media', entity_row.id, p_region_slug);
$function$;

create or replace function public.get_visible_content_record(
  p_entity_type text, p_entity_id uuid, p_region_slug text default 'global'
)
returns jsonb language plpgsql stable security invoker set search_path = ''
as $function$
declare v_item jsonb;
begin
  if not private.can_view_public_content(p_entity_type, p_entity_id, p_region_slug) then return null; end if;
  case p_entity_type
    when 'service' then select to_jsonb(entity_row) into v_item from public.services entity_row where entity_row.id = p_entity_id;
    when 'product' then select to_jsonb(entity_row) into v_item from public.products entity_row where entity_row.id = p_entity_id;
    when 'workshop' then select to_jsonb(entity_row) into v_item from public.workshops entity_row where entity_row.id = p_entity_id;
    when 'technician' then select to_jsonb(entity_row) into v_item from public.technicians entity_row where entity_row.id = p_entity_id;
    when 'contact' then select to_jsonb(entity_row) into v_item from public.contacts entity_row where entity_row.id = p_entity_id;
    when 'media' then select to_jsonb(entity_row) into v_item from public.media entity_row where entity_row.id = p_entity_id;
    else return null;
  end case;
  return v_item;
end
$function$;

revoke all on function public.check_permission(text, text) from public;
revoke all on function public.get_visible_content(text) from public;
revoke all on function public.get_visible_content_record(text, uuid, text) from public;
grant execute on function public.check_permission(text, text) to anon, authenticated;
grant execute on function public.get_visible_content(text) to anon, authenticated;
grant execute on function public.get_visible_content_record(text, uuid, text) to anon, authenticated;
