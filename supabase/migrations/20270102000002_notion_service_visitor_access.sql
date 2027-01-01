-- Notion View Access Role: Content Service/Product/Technician/Workshop are accessible to Owner and Visitor.
-- Service record Role and Region selections further constrain Visitor visibility.
grant select on table public.service to anon;

drop policy if exists "Visitor read service" on public.service;
drop policy if exists "Visitor read public services" on public.service;
drop policy if exists "Authenticated Visitor read service" on public.service;

create policy "Visitor read public services"
on public.service
for select
to anon
using (
  (cardinality(coalesce(role, array[]::text[])) = 0 or role @> array['Visitor']::text[])
  and
  (cardinality(coalesce(region, array[]::text[])) = 0 or region @> array['Global']::text[])
);

create policy "Authenticated Visitor read service"
on public.service
for select
to authenticated
using (
  coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'Visitor'
  and
  (cardinality(coalesce(role, array[]::text[])) = 0 or role @> array['Visitor']::text[])
  and
  (
    cardinality(coalesce(region, array[]::text[])) = 0
    or region @> array['Global']::text[]
    or (
      nullif(auth.jwt() -> 'app_metadata' ->> 'region', '') is not null
      and region @> array[auth.jwt() -> 'app_metadata' ->> 'region']::text[]
    )
  )
);
