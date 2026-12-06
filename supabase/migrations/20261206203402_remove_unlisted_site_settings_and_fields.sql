-- Remove application fields and settings not present in the current Notion specification.
drop policy if exists "Public can read site settings" on public.site_setting;
drop table if exists public.site_setting;

drop policy if exists "Public can read active regions" on public.region;
drop policy if exists "Public can read active languages" on public.language;
drop policy if exists "Public can read active themes" on public.theme;
drop policy if exists "Public can read active services" on public.service;
drop policy if exists "Public can read active products" on public.product;
drop policy if exists "Public can read active workshops" on public.workshop;
drop policy if exists "Public can read active technicians" on public.technician;

alter table public.region drop column if exists is_active;
alter table public.language drop column if exists is_active;
alter table public.theme drop column if exists is_active;
alter table public.service drop column if exists is_active, drop column if exists slug, drop column if exists created_at;
alter table public.product drop column if exists is_active, drop column if exists slug, drop column if exists created_at;
alter table public.workshop
  drop column if exists is_active,
  drop column if exists slug,
  drop column if exists description,
  drop column if exists location,
  drop column if exists map_url,
  drop column if exists icon,
  drop column if exists created_at;
alter table public.technician
  drop column if exists is_active,
  drop column if exists slug,
  drop column if exists description,
  drop column if exists skill,
  drop column if exists phone_number,
  drop column if exists whatsapp,
  drop column if exists email,
  drop column if exists icon,
  drop column if exists created_at;

create policy "Public can read regions" on public.region for select to anon, authenticated using (true);
create policy "Public can read languages" on public.language for select to anon, authenticated using (true);
create policy "Public can read themes" on public.theme for select to anon, authenticated using (true);
create policy "Public can read services" on public.service for select to anon, authenticated using (true);
create policy "Public can read products" on public.product for select to anon, authenticated using (true);
create policy "Public can read workshops" on public.workshop for select to anon, authenticated using (true);
create policy "Public can read technicians" on public.technician for select to anon, authenticated using (true);
