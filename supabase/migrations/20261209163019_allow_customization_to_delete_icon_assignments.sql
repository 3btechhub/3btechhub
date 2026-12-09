create policy icon_assignments_delete on public.site_settings
for delete to authenticated
using (setting_key like 'icon:%' and private.has_permission('customization.manage'::text));