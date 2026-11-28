-- Seed the user-provided 3B TECH HUB catalogue and public detail relationships.
begin;

insert into public.workshops(name,slug,description,location)
values
 ('Aynul TV Servicing Center','aynul-tv-servicing-center',null,'Kamdia, Gobindagonj, Gaibandha'),
 ('Faruk Phone Servicing Center','faruk-phone-servicing-center',null,'Kamdia, Gobindagonj, Gaibandha'),
 ('All Servicing Center','all-servicing-center',null,'Souk Douli, Dakhel 1, Tabuk')
on conflict(slug) do update set name=excluded.name,location=excluded.location;

insert into public.technicians(name,slug,description,skill)
values
 ('Aynul Haque','aynul-haque',null,'TV, General Electricity'),
 ('Omor Faruk','omor-faruk',null,'Phone, General Electricity'),
 ('Roni Mia','roni-mia',null,'Satellite, Computer, Phone, General Electricity')
on conflict(slug) do update set name=excluded.name,skill=excluded.skill;

insert into public.products(name,slug,description)
values
 ('Television','television',null),('TV Wall Mount','tv-wall-mount',null),('TV Stand','tv-stand',null),
 ('TV Remote','tv-remote',null),('TV LED','tv-led',null),('Remote Battery','remote-battery',null),
 ('Phone','phone',null),('Phone Display','phone-display',null),('Phone Battery','phone-battery',null),
 ('Phone Charger','phone-charger',null),('Phone Cover','phone-cover',null),('Display Protector','display-protector',null),
 ('Earphone','earphone',null),('Satellite Dish','satellite-dish',null),('Satellite Receiver','satellite-receiver',null),
 ('Receiver Charger','receiver-charger',null),('Satellite LNB','satellite-lnb',null),('Receiver Remote','receiver-remote',null),
 ('Coaxial Cable','coaxial-cable',null),('HDMI Cable','hdmi-cable',null)
on conflict(slug) do update set name=excluded.name;

insert into public.services(name,slug,description)
values
 ('Buy & Sell','buy-and-sell',null),
 ('Setup & Installation','setup-and-installation',null),
 ('Repair & Maintenance','repair-and-maintenance',null)
on conflict(slug) do nothing;

insert into public.contacts(type,name,value)
select v.type,v.name,v.value
from (values
 ('Phone Number','Aynul TV Servicing Center','+8801713760878'),
 ('Map','Aynul TV Servicing Center','https://maps.app.goo.gl/NfBogqiSamXrJTQe8'),
 ('Phone Number','Faruk Phone Servicing Center','+01767285959'),
 ('Map','Faruk Phone Servicing Center','https://maps.app.goo.gl/MaLRF6Fay4qQ4bkWA'),
 ('Phone Number','All Servicing Center','+966569695270'),
 ('Map','All Servicing Center','https://maps.app.goo.gl/SDRHKSLLLsHMN4n68')
) v(type,name,value)
where not exists(select 1 from public.contacts c where c.type=v.type and c.name=v.name and c.value=v.value);

insert into public.relations(source_type,source_id,target_type,target_id)
select 'technician',t.id,'workshop',w.id
from (values
 ('aynul-haque','aynul-tv-servicing-center'),
 ('omor-faruk','faruk-phone-servicing-center'),
 ('roni-mia','all-servicing-center')
) v(technician_slug,workshop_slug)
join public.technicians t on t.slug=v.technician_slug
join public.workshops w on w.slug=v.workshop_slug
on conflict do nothing;

insert into public.relations(source_type,source_id,target_type,target_id)
select 'product',p.id,'workshop',w.id
from (values
 ('television','aynul-tv-servicing-center'),
 ('tv-wall-mount','aynul-tv-servicing-center'),('tv-stand','aynul-tv-servicing-center'),
 ('tv-remote','aynul-tv-servicing-center'),('tv-led','aynul-tv-servicing-center'),
 ('remote-battery','aynul-tv-servicing-center'),
 ('phone','faruk-phone-servicing-center'),('phone-display','faruk-phone-servicing-center'),
 ('phone-battery','faruk-phone-servicing-center'),('phone-charger','faruk-phone-servicing-center'),
 ('phone-cover','faruk-phone-servicing-center'),('display-protector','faruk-phone-servicing-center'),
 ('earphone','faruk-phone-servicing-center'),
 ('tv-wall-mount','all-servicing-center'),('tv-stand','all-servicing-center'),
 ('tv-remote','all-servicing-center'),('tv-led','all-servicing-center'),
 ('remote-battery','all-servicing-center'),('satellite-dish','all-servicing-center'),
 ('satellite-receiver','all-servicing-center'),('receiver-charger','all-servicing-center'),
 ('satellite-lnb','all-servicing-center'),('receiver-remote','all-servicing-center'),
 ('coaxial-cable','all-servicing-center'),('hdmi-cable','all-servicing-center')
) v(product_slug,workshop_slug)
join public.products p on p.slug=v.product_slug
join public.workshops w on w.slug=v.workshop_slug
on conflict do nothing;

insert into public.relations(source_type,source_id,target_type,target_id)
select 'contact',c.id,'workshop',w.id
from public.contacts c join public.workshops w on w.name=c.name
where c.name in ('Aynul TV Servicing Center','Faruk Phone Servicing Center','All Servicing Center')
on conflict do nothing;

-- Public-facing records are visible to all existing effective Roles.
insert into public.content_role_visibility(entity_type,entity_id,role_id)
select x.entity_type,x.entity_id,r.id
from (
 select 'service'::text entity_type,id entity_id from public.services
 union all select 'product',id from public.products
 union all select 'workshop',id from public.workshops
 union all select 'technician',id from public.technicians
 union all select 'contact',id from public.contacts
) x cross join public.roles r
on conflict(entity_type,entity_id,role_id) do nothing;

-- Service categories are Global; location-specific entities inherit their Region from linked Workshops.
insert into public.content_region_visibility(entity_type,entity_id,region_id)
select 'service',s.id,rg.id from public.services s join public.regions rg on rg.slug='global'
on conflict(entity_type,entity_id,region_id) do nothing;

insert into public.content_region_visibility(entity_type,entity_id,region_id)
select distinct q.entity_type,q.entity_id,rg.id from (
 select 'workshop'::text entity_type,w.id entity_id,
  case when lower(w.location) like '%gaibandha%' or lower(w.location) like '%gobindagonj%' then 'bangladesh' else 'saudi-arabia' end region_slug
 from public.workshops w
 union all
 select 'technician',t.id,
  case when lower(w.location) like '%gaibandha%' or lower(w.location) like '%gobindagonj%' then 'bangladesh' else 'saudi-arabia' end
 from public.technicians t join public.relations r on r.source_type='technician' and r.source_id=t.id and r.target_type='workshop'
 join public.workshops w on w.id=r.target_id
 union all
 select 'contact',c.id,
  case when lower(w.location) like '%gaibandha%' or lower(w.location) like '%gobindagonj%' then 'bangladesh' else 'saudi-arabia' end
 from public.contacts c join public.relations r on r.source_type='contact' and r.source_id=c.id and r.target_type='workshop'
 join public.workshops w on w.id=r.target_id
 union all
 select 'product',p.id,
  case when lower(w.location) like '%gaibandha%' or lower(w.location) like '%gobindagonj%' then 'bangladesh' else 'saudi-arabia' end
 from public.products p join public.relations r on r.source_type='product' and r.source_id=p.id and r.target_type='workshop'
 join public.workshops w on w.id=r.target_id
) q join public.regions rg on rg.slug=q.region_slug
on conflict(entity_type,entity_id,region_id) do nothing;

create or replace function private.get_visible_record_context(p_entity_type text,p_entity_id uuid,p_region_slug text default 'global')
returns jsonb language plpgsql stable security definer set search_path=''
as $function$
declare v_record jsonb; v_related jsonb;
begin
 if not private.can_view_public_content(p_entity_type,p_entity_id,p_region_slug) then return null; end if;
 case p_entity_type
  when 'service' then select to_jsonb(x) into v_record from public.services x where x.id=p_entity_id;
  when 'product' then select to_jsonb(x) into v_record from public.products x where x.id=p_entity_id;
  when 'workshop' then select to_jsonb(x) into v_record from public.workshops x where x.id=p_entity_id;
  when 'technician' then select to_jsonb(x) into v_record from public.technicians x where x.id=p_entity_id;
  when 'contact' then select to_jsonb(x) into v_record from public.contacts x where x.id=p_entity_id;
  when 'media' then select to_jsonb(x) into v_record from public.media x where x.id=p_entity_id;
  else return null;
 end case;
 select coalesce(jsonb_agg(jsonb_build_object('entity_type',rel.other_type,'item',public.get_visible_content_record(rel.other_type,rel.other_id,p_region_slug)) order by rel.other_type),'[]'::jsonb)
 into v_related
 from (
  select case when r.source_type=p_entity_type and r.source_id=p_entity_id then r.target_type else r.source_type end other_type,
         case when r.source_type=p_entity_type and r.source_id=p_entity_id then r.target_id else r.source_id end other_id
  from public.relations r
  where (r.source_type=p_entity_type and r.source_id=p_entity_id) or (r.target_type=p_entity_type and r.target_id=p_entity_id)
 ) rel
 where public.get_visible_content_record(rel.other_type,rel.other_id,p_region_slug) is not null;
 return jsonb_build_object('record',v_record,'related',v_related);
end
$function$;
revoke all on function private.get_visible_record_context(text,uuid,text) from public;
grant usage on schema private to anon,authenticated;
grant execute on function private.get_visible_record_context(text,uuid,text) to anon,authenticated;
create or replace function public.get_visible_record_context(p_entity_type text,p_entity_id uuid,p_region_slug text default 'global')
returns jsonb language sql stable security invoker set search_path=''
as $function$ select private.get_visible_record_context(p_entity_type,p_entity_id,p_region_slug); $function$;
revoke all on function public.get_visible_record_context(text,uuid,text) from public;
grant execute on function public.get_visible_record_context(text,uuid,text) to anon,authenticated;
commit;
