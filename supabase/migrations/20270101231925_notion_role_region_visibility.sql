-- Enforce Notion's row visibility rules for Service records.
-- A selected Role limits visibility to that role; an empty Role list is unrestricted.
-- A selected Region limits visibility to that region; Global remains globally visible.
drop policy if exists "Authenticated Visitor read service" on public.service;
drop policy if exists "Authenticated role and region read service" on public.service;

create policy "Authenticated role and region read service"
on public.service
for select
to authenticated
using (
  nullif((select auth.jwt() -> 'app_metadata' ->> 'role'), '') is not null
  and (
    cardinality(coalesce(role, array[]::text[])) = 0
    or role @> array[(select auth.jwt() -> 'app_metadata' ->> 'role')]::text[]
  )
  and (
    cardinality(coalesce(region, array[]::text[])) = 0
    or region @> array['Global']::text[]
    or (
      nullif((select auth.jwt() -> 'app_metadata' ->> 'region'), '') is not null
      and region @> array[(select auth.jwt() -> 'app_metadata' ->> 'region')]::text[]
    )
  )
);
