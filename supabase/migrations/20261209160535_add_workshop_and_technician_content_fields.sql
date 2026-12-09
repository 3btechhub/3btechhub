alter table public.content
  add column if not exists skill text,
  add column if not exists location text,
  add column if not exists map text,
  add column if not exists phone_number text,
  add column if not exists whatsapp_link text;

alter table public.content
  drop constraint if exists content_map_url_check,
  add constraint content_map_url_check
    check (map is null or map ~* '^https?://'),
  drop constraint if exists content_whatsapp_link_url_check,
  add constraint content_whatsapp_link_url_check
    check (whatsapp_link is null or whatsapp_link ~* '^https?://');
