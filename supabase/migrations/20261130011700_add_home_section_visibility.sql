-- Persist configurable homepage section visibility and allow public clients to read this non-sensitive setting.
insert into public.settings (name, value, is_sensitive)
values (
  'home_section_visibility',
  '{"intro":true,"what_we_do":true,"related_products":true,"our_services":false,"our_products":false,"workshop":false,"technician":false,"contact":true,"gallery":true}'::jsonb,
  false
)
on conflict (name) do update
set value = excluded.value, is_sensitive = false, updated_at = now();

drop policy if exists settings_home_section_visibility_read on public.settings;
create policy settings_home_section_visibility_read
on public.settings for select to anon
using (name = 'home_section_visibility' and is_sensitive = false);
