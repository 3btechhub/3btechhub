-- Global is an all-country view, not a country-specific Region.
-- Keep Role visibility enforced, but do not apply Country visibility filters in Global.
create or replace function private.can_view_public_content(
  p_entity_type text, p_entity_id uuid, p_region_slug text default 'global'
)
returns boolean language plpgsql stable security definer set search_path = ''
as $function$
declare
  v_role text := private.effective_role_name();
  v_region_slug text := lower(coalesce(nullif(p_region_slug, ''), 'global'));
  v_has_region_rules boolean;
begin
  if p_entity_type not in ('service', 'product', 'workshop', 'technician', 'contact', 'media') then
    return false;
  end if;

  if not private.has_permission('content.' || p_entity_type, 'View') then
    return false;
  end if;

  -- Role-based visibility always applies, regardless of selected Region.
  if not exists (
    select 1
    from public.content_role_visibility visibility
    join public.roles role_record on role_record.id = visibility.role_id
    where visibility.entity_type = p_entity_type
      and visibility.entity_id = p_entity_id
      and role_record.name = v_role
  ) then
    return false;
  end if;

  -- Global includes every Country-specific record and every Global record.
  -- Country filters are applied only when a specific Country is selected.
  if v_region_slug = 'global' then
    return true;
  end if;

  select exists (
    select 1
    from public.content_region_visibility visibility
    where visibility.entity_type = p_entity_type
      and visibility.entity_id = p_entity_id
  ) into v_has_region_rules;

  if not v_has_region_rules then
    return true;
  end if;

  return exists (
    select 1
    from public.content_region_visibility visibility
    join public.regions region_record on region_record.id = visibility.region_id
    where visibility.entity_type = p_entity_type
      and visibility.entity_id = p_entity_id
      and (region_record.slug = 'global' or region_record.slug = v_region_slug)
  );
end
$function$;

revoke all on function private.can_view_public_content(text, uuid, text) from public;
grant execute on function private.can_view_public_content(text, uuid, text) to anon, authenticated;
