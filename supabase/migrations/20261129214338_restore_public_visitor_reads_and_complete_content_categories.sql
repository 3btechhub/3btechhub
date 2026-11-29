create or replace function private.has_permission(p_name text, p_action text)
returns boolean
language sql stable security definer set search_path = ''
as $function$
  select
    private.effective_role_name() = 'Owner'
    or exists (
      select 1
      from public.role_permissions rp
      join public.roles r on r.id = rp.role_id
      join public.permissions p on p.id = rp.permission_id
      where r.name = private.effective_role_name()
        and p.name = p_name
        and p.action = p_action
    );
$function$;

create or replace function private.enforce_content_icon()
returns trigger language plpgsql security definer set search_path = ''
as $function$
begin
  if new.icon_media_id is null then
    if tg_op = 'UPDATE' and old.icon_media_id is not null then
      delete from private.content_icon_assignments
      where media_id = old.icon_media_id
        and entity_type = tg_table_name
        and entity_id = old.id;
    end if;
    return new;
  end if;
  if not exists (
    select 1 from public.media m
    where m.id = new.icon_media_id and m.file_type = 'Icon'
  ) then
    raise exception 'The selected media asset is not an Icon.';
  end if;
  if tg_op = 'UPDATE' and old.icon_media_id is distinct from new.icon_media_id then
    delete from private.content_icon_assignments
    where media_id = old.icon_media_id
      and entity_type = tg_table_name
      and entity_id = old.id;
  end if;
  insert into private.content_icon_assignments(media_id, entity_type, entity_id)
  values(new.icon_media_id, tg_table_name, new.id)
  on conflict(media_id) do nothing;
  if not exists (
    select 1 from private.content_icon_assignments a
    where a.media_id = new.icon_media_id
      and a.entity_type = tg_table_name
      and a.entity_id = new.id
  ) then
    raise exception 'This Icon is already assigned to another content record. Choose a different Icon.';
  end if;
  return new;
end;
$function$;

create or replace function private.assign_new_permissions_to_owner()
returns trigger language plpgsql security definer set search_path = ''
as $function$
begin
  insert into public.role_permissions(role_id, permission_id)
  select r.id, new.id from public.roles r where r.name = 'Owner'
  on conflict(role_id, permission_id) do nothing;
  return new;
end;
$function$;

drop trigger if exists permissions_assign_owner on public.permissions;
create trigger permissions_assign_owner
after insert on public.permissions
for each row execute function private.assign_new_permissions_to_owner();

insert into public.role_permissions(role_id, permission_id)
select r.id, p.id from public.roles r cross join public.permissions p
where r.name = 'Owner'
on conflict(role_id, permission_id) do nothing;

update public.what_we_do set name = 'Buy', slug = 'buy' where slug = 'buy-and-sell';
update public.what_we_do set name = 'Repair', slug = 'repair' where slug = 'repair-and-maintenance';
update public.what_we_do set name = 'Install', slug = 'install' where slug = 'setup-and-installation';

insert into public.what_we_do(name, slug, description, icon_media_id)
values ('Sell', 'sell', null, null)
on conflict(slug) do nothing;

insert into public.content_role_visibility(entity_type, entity_id, role_id)
select 'what_we_do', w.id, r.id from public.what_we_do w cross join public.roles r
where w.slug = 'sell'
on conflict(entity_type, entity_id, role_id) do nothing;

insert into public.content_region_visibility(entity_type, entity_id, region_id)
select 'what_we_do', w.id, g.id from public.what_we_do w cross join public.regions g
where w.slug = 'sell'
on conflict(entity_type, entity_id, region_id) do nothing;

insert into public.our_services(name, slug, description, icon_media_id)
values
 ('Television Repair', 'television-repair', null, null),
 ('Phone Repair', 'phone-repair', null, null),
 ('Satellite Dish Repair', 'satellite-dish-repair', null, null),
 ('Satellite Dish Installation', 'satellite-dish-installation', null, null)
on conflict(slug) do nothing;

insert into public.content_role_visibility(entity_type, entity_id, role_id)
select 'our_services', s.id, r.id from public.our_services s cross join public.roles r
where s.slug in ('television-repair','phone-repair','satellite-dish-repair','satellite-dish-installation')
on conflict(entity_type, entity_id, role_id) do nothing;

insert into public.content_region_visibility(entity_type, entity_id, region_id)
select 'our_services', s.id, g.id from public.our_services s cross join public.regions g
where s.slug in ('television-repair','phone-repair','satellite-dish-repair','satellite-dish-installation')
on conflict(entity_type, entity_id, region_id) do nothing;

delete from public.relations r
using public.what_we_do w, public.related_products p
where w.slug = 'buy' and p.slug = 'satellite-dish'
  and r.source_type = 'related_products' and r.source_id = p.id
  and r.target_type = 'what_we_do' and r.target_id = w.id;

insert into public.relations(source_type, source_id, target_type, target_id)
select 'related_products', p.id, 'what_we_do', w.id
from public.what_we_do w join public.related_products p on p.slug in ('phone','television')
where w.slug in ('buy','sell')
on conflict(source_type, source_id, target_type, target_id) do nothing;

insert into public.relations(source_type, source_id, target_type, target_id)
select 'our_services', s.id, 'what_we_do', w.id
from public.our_services s
join public.what_we_do w on
  (s.slug in ('television-repair','phone-repair','satellite-dish-repair') and w.slug='repair')
  or (s.slug='satellite-dish-installation' and w.slug='install')
on conflict(source_type, source_id, target_type, target_id) do nothing;

insert into public.relations(source_type, source_id, target_type, target_id)
select 'our_services', s.id, 'related_products', p.id
from public.our_services s
join public.related_products p on
  (s.slug='television-repair' and p.slug='television')
  or (s.slug='phone-repair' and p.slug='phone')
  or (s.slug in ('satellite-dish-repair','satellite-dish-installation') and p.slug='satellite-dish')
on conflict(source_type, source_id, target_type, target_id) do nothing;

revoke execute on function private.has_permission(text, text) from public, anon;
grant execute on function private.has_permission(text, text) to authenticated, service_role;
