create or replace view public."Gallery" with (security_invoker = true) as
  select * from public.media;
grant select on public."Gallery" to anon,authenticated;