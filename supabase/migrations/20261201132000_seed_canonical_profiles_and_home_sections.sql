begin;
update public.workshops set description='TV repair and servicing in Kamdia, Gobindagonj, Gaibandha.',updated_at=now() where slug='aynul-tv-servicing-center';
update public.workshops set description='Mobile phone repair and servicing in Kamdia, Gobindagonj, Gaibandha.',updated_at=now() where slug='faruk-phone-servicing-center';
update public.technicians set description='TV and general electrical technician at Aynul TV Servicing Center.',skill='TV, General Electrical Work',phone_number='+8801713760878',whatsapp='https://wa.me/8801713760878',updated_at=now() where slug='aynul-haque';
update public.technicians set description='Mobile phone and general electrical technician at Faruk Phone Servicing Center.',skill='Phone, General Electrical Work',phone_number='+8801767285959',whatsapp='https://wa.me/8801767285959',updated_at=now() where slug='omor-faruk';
update public.technicians set description='Satellite, computer, mobile phone and general electrical technician at All Servicing Center.',skill='Satellite, Computer, Phone, General Electrical Work',phone_number='+966569695270',whatsapp='https://wa.me/966569695270',email='ronimia@disroot.org',updated_at=now() where slug='roni-mia';
insert into public.content_role_visibility(entity_type,entity_id,role_id)
select 'product',p.id,r.id from public.related_products p cross join public.roles r
where p.slug in ('led-tv','feature-phone','smartphone','camera-dvr','camera-adapter')
and not exists(select 1 from public.content_role_visibility v where v.entity_type='product' and v.entity_id=p.id and v.role_id=r.id);
insert into public.content_region_visibility(entity_type,entity_id,region_id)
select 'product',p.id,g.id from public.related_products p join public.regions g on g.slug='global'
where p.slug in ('led-tv','feature-phone','smartphone','camera-dvr','camera-adapter')
and not exists(select 1 from public.content_region_visibility v where v.entity_type='product' and v.entity_id=p.id and v.region_id=g.id);
update public.settings set value='{"intro":true,"what_we_do":true,"product_category":true,"our_products":true,"our_workshops":true,"our_technicians":true,"gallery":true}'::jsonb,updated_at=now() where name='home_section_visibility';
insert into public.settings(name,value,is_sensitive)
select 'home_section_visibility','{"intro":true,"what_we_do":true,"product_category":true,"our_products":true,"our_workshops":true,"our_technicians":true,"gallery":true}'::jsonb,false
where not exists(select 1 from public.settings where name='home_section_visibility');
commit;