begin;

-- Match the canonical Notion table names while retaining the existing physical
-- public.workshops and public.technicians tables and all their records.
create or replace view public."Workshops" with (security_invoker=true) as
 select id,name,slug,description,location,map_url,icon_media_id,created_at,updated_at
 from public.workshops;

create or replace view public."Technicians" with (security_invoker=true) as
 select id,name,slug,description,skill,phone_number,whatsapp,email,icon_media_id,created_at,updated_at
 from public.technicians;

grant select,insert,update,delete on public."Workshops",public."Technicians" to anon,authenticated;

-- The new views replace the old display names; underlying profile data is kept.
drop view if exists public."Our Workshops";
drop view if exists public."Our Technicians";

-- Rename only the two Home section visibility keys. Preserve all other settings.
update public.settings
set value = (coalesce(value,'{}'::jsonb) - 'our_workshops' - 'our_technicians')
  || jsonb_build_object(
    'workshops', coalesce(value->'our_workshops',value->'workshops','true'::jsonb),
    'technicians', coalesce(value->'our_technicians',value->'technicians','true'::jsonb)
  ),
  updated_at = now()
where name = 'home_section_visibility'
  and (value ? 'our_workshops' or value ? 'our_technicians');

-- Align stored Relation Display field labels with the canonical Technician field name.
update public.relation_display_configs
set display_fields = array_replace(display_fields,'Skills / Expertise','Skill')
where 'Skills / Expertise' = any(display_fields);

commit;
