-- Notion-defined role catalog and access rules for 3B TECH HUB.
-- Role assignment is read from Supabase Auth app_metadata.role.
-- No user-role relation is created because Notion does not define one.

insert into public.role (name, description, assigned_permissions)
values
  ('Owner', '', array['Create','Read','Update','Delete']::text[]),
  ('Admin', '', array[]::text[]),
  ('Member', '', array[]::text[]),
  ('Visitor', '', array[]::text[])
on conflict (name) do update
set assigned_permissions = excluded.assigned_permissions;

alter table public.service enable row level security;
alter table public.role enable row level security;
alter table public.region enable row level security;

revoke all on table public.service, public.role, public.region from anon, authenticated;
grant select, insert, update, delete on table public.service, public.role, public.region to authenticated;
grant select on table public.service to anon;

do $$
declare p record;
begin
  for p in
    select schemaname, tablename, policyname
    from pg_policies
    where schemaname = 'public'
      and tablename in ('service','role','region')
  loop
    execute format('drop policy if exists %I on %I.%I', p.policyname, p.schemaname, p.tablename);
  end loop;
end $$;

create policy "Owner full access to service"
on public.service for all to authenticated
using ((select auth.jwt()->'app_metadata'->>'role') = 'Owner')
with check ((select auth.jwt()->'app_metadata'->>'role') = 'Owner');

create policy "Visitor read service"
on public.service for select to anon, authenticated
using (
  (select auth.role()) = 'anon'
  or (select auth.jwt()->'app_metadata'->>'role') = 'Visitor'
);

create policy "Owner full access to role"
on public.role for all to authenticated
using ((select auth.jwt()->'app_metadata'->>'role') = 'Owner')
with check ((select auth.jwt()->'app_metadata'->>'role') = 'Owner');

create policy "Owner full access to region"
on public.region for all to authenticated
using ((select auth.jwt()->'app_metadata'->>'role') = 'Owner')
with check ((select auth.jwt()->'app_metadata'->>'role') = 'Owner');
