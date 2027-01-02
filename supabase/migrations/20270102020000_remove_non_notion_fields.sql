-- Match the Notion Role Fields exactly: Name and Description only.
alter table public.role drop column if exists assigned_permissions;
-- Duration is not a Notion Video field; ensure no legacy column remains.
alter table public.video drop column if exists duration;
