insert into public.settings(name,value,is_sensitive)
values('public_list_controls','{"search":true,"filter":true,"sort":true}'::jsonb,false)
on conflict(name) do nothing;

grant select on public.settings to anon;

create policy settings_public_list_controls_read
on public.settings
for select
to anon
using (name='public_list_controls' and is_sensitive=false);
