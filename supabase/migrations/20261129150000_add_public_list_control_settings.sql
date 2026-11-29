insert into public.settings(name,value,is_sensitive)
values('public_list_controls','{"search":true,"filter":true,"sort":true}'::jsonb,false)
on conflict(name) do nothing;

create or replace function public.get_public_list_controls()
returns jsonb
language sql
stable
security definer
set search_path=public,pg_temp
as $$
  select coalesce(
    (select value from public.settings where name='public_list_controls' and is_sensitive=false),
    '{"search":true,"filter":true,"sort":true}'::jsonb
  );
$$;

revoke all on function public.get_public_list_controls() from public;
grant execute on function public.get_public_list_controls() to anon,authenticated;
