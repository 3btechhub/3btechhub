begin;
grant select, insert, update, delete on public."Region" to authenticated;
grant select, insert, update, delete on public."Setting" to authenticated;
grant select, insert, update, delete on public."Role" to authenticated;
grant select, insert, update, delete on public."Permission" to authenticated;
alter table public.profiles add column if not exists avatar_url text;
commit;
