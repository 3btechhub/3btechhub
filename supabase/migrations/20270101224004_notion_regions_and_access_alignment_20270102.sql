-- Synchronize Notion Region records and align service access with View Access Role.
insert into public.region (name, description)
values ('Global', ''), ('Bangladesh', ''), ('Saudi Arabia', '')
on conflict (name) do update set description = excluded.description;

drop policy if exists "Visitor read service" on public.service;
revoke select on table public.service from anon;
