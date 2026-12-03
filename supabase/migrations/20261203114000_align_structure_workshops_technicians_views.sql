-- Align public API names with the canonical Notion Structure Table List.
-- Keep normalized storage tables and existing compatibility views intact.
create or replace view public."Workshops"
with (security_invoker = true)
as
select
  id,
  name,
  slug,
  description,
  location,
  map_url as map,
  icon_media_id,
  created_at,
  updated_at
from public.workshops;

create or replace view public."Technicians"
with (security_invoker = true)
as
select
  id,
  name,
  slug,
  description,
  skill,
  phone_number,
  whatsapp,
  email,
  icon_media_id,
  created_at,
  updated_at
from public.technicians;

grant select, insert, update, delete on public."Workshops" to anon, authenticated;
grant select, insert, update, delete on public."Technicians" to anon, authenticated;
