alter table private.content_icon_assignments drop constraint content_icon_assignments_entity_type_check;
alter table private.content_icon_assignments add constraint content_icon_assignments_entity_type_check check (entity_type = any (array['what_we_do','related_products','our_services','our_products','workshops','technicians','contacts']::text[]));
insert into public.media(name,slug,description,file_type,file_path,url,original_filename,mime_type,file_size)
values
('Buy','static-item-buy','Built-in unique icon for Buy','Icon','static/icons/item-buy.svg','https://3btechhub.github.io/3btechhub/assets/icons/item-buy.svg','item-buy.svg','image/svg+xml',389),
('Sell','static-item-sell','Built-in unique icon for Sell','Icon','static/icons/item-sell.svg','https://3btechhub.github.io/3btechhub/assets/icons/item-sell.svg','item-sell.svg','image/svg+xml',390),
('Repair','static-item-repair','Built-in unique icon for Repair','Icon','static/icons/item-repair.svg','https://3btechhub.github.io/3btechhub/assets/icons/item-repair.svg','item-repair.svg','image/svg+xml',389),
('Install','static-item-install','Built-in unique icon for Install','Icon','static/icons/item-install.svg','https://3btechhub.github.io/3btechhub/assets/icons/item-install.svg','item-install.svg','image/svg+xml',389),
('Phone','static-item-related-phone','Built-in unique icon for Phone','Icon','static/icons/item-related-phone.svg','https://3btechhub.github.io/3btechhub/assets/icons/item-related-phone.svg','item-related-phone.svg','image/svg+xml',389),
('Satellite Dish','static-item-related-satellite-dish','Built-in unique icon for Satellite Dish','Icon','static/icons/item-related-satellite-dish.svg','https://3btechhub.github.io/3btechhub/assets/icons/item-related-satellite-dish.svg','item-related-satellite-dish.svg','image/svg+xml',389),
('Television','static-item-related-television','Built-in unique icon for Television','Icon','static/icons/item-related-television.svg','https://3btechhub.github.io/3btechhub/assets/icons/item-related-television.svg','item-related-television.svg','image/svg+xml',389),
('Television Repair','static-item-television-repair','Built-in unique icon for Television Repair','Icon','static/icons/item-television-repair.svg','https://3btechhub.github.io/3btechhub/assets/icons/item-television-repair.svg','item-television-repair.svg','image/svg+xml',389),
('Phone Repair','static-item-phone-repair','Built-in unique icon for Phone Repair','Icon','static/icons/item-phone-repair.svg','https://3btechhub.github.io/3btechhub/assets/icons/item-phone-repair.svg','item-phone-repair.svg','image/svg+xml',389),
('Satellite Dish Repair','static-item-satellite-dish-repair','Built-in unique icon for Satellite Dish Repair','Icon','static/icons/item-satellite-dish-repair.svg','https://3btechhub.github.io/3btechhub/assets/icons/item-satellite-dish-repair.svg','item-satellite-dish-repair.svg','image/svg+xml',389),
('Satellite Dish Installation','static-item-satellite-dish-installation','Built-in unique icon for Satellite Dish Installation','Icon','static/icons/item-satellite-dish-installation.svg','https://3btechhub.github.io/3btechhub/assets/icons/item-satellite-dish-installation.svg','item-satellite-dish-installation.svg','image/svg+xml',389),
('Coaxial Cable','static-item-coaxial-cable','Built-in unique icon for Coaxial Cable','Icon','static/icons/item-coaxial-cable.svg','https://3btechhub.github.io/3btechhub/assets/icons/item-coaxial-cable.svg','item-coaxial-cable.svg','image/svg+xml',390),
('Display Protector','static-item-display-protector','Built-in unique icon for Display Protector','Icon','static/icons/item-display-protector.svg','https://3btechhub.github.io/3btechhub/assets/icons/item-display-protector.svg','item-display-protector.svg','image/svg+xml',389),
('Earphone','static-item-earphone','Built-in unique icon for Earphone','Icon','static/icons/item-earphone.svg','https://3btechhub.github.io/3btechhub/assets/icons/item-earphone.svg','item-earphone.svg','image/svg+xml',389),
('HDMI Cable','static-item-hdmi-cable','Built-in unique icon for HDMI Cable','Icon','static/icons/item-hdmi-cable.svg','https://3btechhub.github.io/3btechhub/assets/icons/item-hdmi-cable.svg','item-hdmi-cable.svg','image/svg+xml',390),
('Phone Battery','static-item-phone-battery','Built-in unique icon for Phone Battery','Icon','static/icons/item-phone-battery.svg','https://3btechhub.github.io/3btechhub/assets/icons/item-phone-battery.svg','item-phone-battery.svg','image/svg+xml',389),
('Phone Charger','static-item-phone-charger','Built-in unique icon for Phone Charger','Icon','static/icons/item-phone-charger.svg','https://3btechhub.github.io/3btechhub/assets/icons/item-phone-charger.svg','item-phone-charger.svg','image/svg+xml',389),
('Phone Cover','static-item-phone-cover','Built-in unique icon for Phone Cover','Icon','static/icons/item-phone-cover.svg','https://3btechhub.github.io/3btechhub/assets/icons/item-phone-cover.svg','item-phone-cover.svg','image/svg+xml',389),
('Phone Display','static-item-phone-display','Built-in unique icon for Phone Display','Icon','static/icons/item-phone-display.svg','https://3btechhub.github.io/3btechhub/assets/icons/item-phone-display.svg','item-phone-display.svg','image/svg+xml',389),
('Receiver Charger','static-item-receiver-charger','Built-in unique icon for Receiver Charger','Icon','static/icons/item-receiver-charger.svg','https://3btechhub.github.io/3btechhub/assets/icons/item-receiver-charger.svg','item-receiver-charger.svg','image/svg+xml',389),
('Receiver Remote','static-item-receiver-remote','Built-in unique icon for Receiver Remote','Icon','static/icons/item-receiver-remote.svg','https://3btechhub.github.io/3btechhub/assets/icons/item-receiver-remote.svg','item-receiver-remote.svg','image/svg+xml',389),
('Remote Battery','static-item-remote-battery','Built-in unique icon for Remote Battery','Icon','static/icons/item-remote-battery.svg','https://3btechhub.github.io/3btechhub/assets/icons/item-remote-battery.svg','item-remote-battery.svg','image/svg+xml',389),
('Satellite LNB','static-item-satellite-lnb','Built-in unique icon for Satellite LNB','Icon','static/icons/item-satellite-lnb.svg','https://3btechhub.github.io/3btechhub/assets/icons/item-satellite-lnb.svg','item-satellite-lnb.svg','image/svg+xml',389),
('Satellite Receiver','static-item-satellite-receiver','Built-in unique icon for Satellite Receiver','Icon','static/icons/item-satellite-receiver.svg','https://3btechhub.github.io/3btechhub/assets/icons/item-satellite-receiver.svg','item-satellite-receiver.svg','image/svg+xml',389),
('TV LED','static-item-tv-led','Built-in unique icon for TV LED','Icon','static/icons/item-tv-led.svg','https://3btechhub.github.io/3btechhub/assets/icons/item-tv-led.svg','item-tv-led.svg','image/svg+xml',389),
('TV Remote','static-item-tv-remote','Built-in unique icon for TV Remote','Icon','static/icons/item-tv-remote.svg','https://3btechhub.github.io/3btechhub/assets/icons/item-tv-remote.svg','item-tv-remote.svg','image/svg+xml',389),
('TV Stand','static-item-tv-stand','Built-in unique icon for TV Stand','Icon','static/icons/item-tv-stand.svg','https://3btechhub.github.io/3btechhub/assets/icons/item-tv-stand.svg','item-tv-stand.svg','image/svg+xml',389),
('TV Wall Mount','static-item-tv-wall-mount','Built-in unique icon for TV Wall Mount','Icon','static/icons/item-tv-wall-mount.svg','https://3btechhub.github.io/3btechhub/assets/icons/item-tv-wall-mount.svg','item-tv-wall-mount.svg','image/svg+xml',389),
('All Servicing Center','static-item-all-servicing-center','Built-in unique icon for All Servicing Center','Icon','static/icons/item-all-servicing-center.svg','https://3btechhub.github.io/3btechhub/assets/icons/item-all-servicing-center.svg','item-all-servicing-center.svg','image/svg+xml',389),
('Aynul TV Servicing Center','static-item-aynul-tv-servicing-center','Built-in unique icon for Aynul TV Servicing Center','Icon','static/icons/item-aynul-tv-servicing-center.svg','https://3btechhub.github.io/3btechhub/assets/icons/item-aynul-tv-servicing-center.svg','item-aynul-tv-servicing-center.svg','image/svg+xml',389),
('Faruk Phone Servicing Center','static-item-faruk-phone-servicing-center','Built-in unique icon for Faruk Phone Servicing Center','Icon','static/icons/item-faruk-phone-servicing-center.svg','https://3btechhub.github.io/3btechhub/assets/icons/item-faruk-phone-servicing-center.svg','item-faruk-phone-servicing-center.svg','image/svg+xml',389),
('Aynul Haque','static-item-aynul-haque','Built-in unique icon for Aynul Haque','Icon','static/icons/item-aynul-haque.svg','https://3btechhub.github.io/3btechhub/assets/icons/item-aynul-haque.svg','item-aynul-haque.svg','image/svg+xml',389),
('Omor Faruk','static-item-omor-faruk','Built-in unique icon for Omor Faruk','Icon','static/icons/item-omor-faruk.svg','https://3btechhub.github.io/3btechhub/assets/icons/item-omor-faruk.svg','item-omor-faruk.svg','image/svg+xml',389),
('Roni Mia','static-item-roni-mia','Built-in unique icon for Roni Mia','Icon','static/icons/item-roni-mia.svg','https://3btechhub.github.io/3btechhub/assets/icons/item-roni-mia.svg','item-roni-mia.svg','image/svg+xml',389),
('All Servicing Center Phone','static-item-all-center-phone','Built-in unique icon for All Servicing Center Phone','Icon','static/icons/item-all-center-phone.svg','https://3btechhub.github.io/3btechhub/assets/icons/item-all-center-phone.svg','item-all-center-phone.svg','image/svg+xml',389),
('All Servicing Center Map','static-item-all-center-map','Built-in unique icon for All Servicing Center Map','Icon','static/icons/item-all-center-map.svg','https://3btechhub.github.io/3btechhub/assets/icons/item-all-center-map.svg','item-all-center-map.svg','image/svg+xml',389),
('Aynul TV Servicing Center Phone','static-item-aynul-center-phone','Built-in unique icon for Aynul TV Servicing Center Phone','Icon','static/icons/item-aynul-center-phone.svg','https://3btechhub.github.io/3btechhub/assets/icons/item-aynul-center-phone.svg','item-aynul-center-phone.svg','image/svg+xml',389),
('Aynul TV Servicing Center Map','static-item-aynul-center-map','Built-in unique icon for Aynul TV Servicing Center Map','Icon','static/icons/item-aynul-center-map.svg','https://3btechhub.github.io/3btechhub/assets/icons/item-aynul-center-map.svg','item-aynul-center-map.svg','image/svg+xml',389),
('Faruk Phone Servicing Center Phone','static-item-faruk-center-phone','Built-in unique icon for Faruk Phone Servicing Center Phone','Icon','static/icons/item-faruk-center-phone.svg','https://3btechhub.github.io/3btechhub/assets/icons/item-faruk-center-phone.svg','item-faruk-center-phone.svg','image/svg+xml',389),
('Faruk Phone Servicing Center Map','static-item-faruk-center-map','Built-in unique icon for Faruk Phone Servicing Center Map','Icon','static/icons/item-faruk-center-map.svg','https://3btechhub.github.io/3btechhub/assets/icons/item-faruk-center-map.svg','item-faruk-center-map.svg','image/svg+xml',389)
on conflict(slug) do update set name=excluded.name,description=excluded.description,file_type=excluded.file_type,file_path=excluded.file_path,url=excluded.url,original_filename=excluded.original_filename,mime_type=excluded.mime_type,file_size=excluded.file_size;
insert into public.content_role_visibility(entity_type,entity_id,role_id)
select 'media',m.id,r.id from public.media m cross join public.roles r where m.slug like 'static-item-%'
on conflict(entity_type,entity_id,role_id) do nothing;
insert into public.content_region_visibility(entity_type,entity_id,region_id)
select 'media',m.id,g.id from public.media m cross join public.regions g where m.slug like 'static-item-%'
on conflict(entity_type,entity_id,region_id) do nothing;
update public.what_we_do t set icon_media_id=m.id from public.media m where t.slug='buy' and m.slug='static-item-buy';
update public.what_we_do t set icon_media_id=m.id from public.media m where t.slug='sell' and m.slug='static-item-sell';
update public.what_we_do t set icon_media_id=m.id from public.media m where t.slug='repair' and m.slug='static-item-repair';
update public.what_we_do t set icon_media_id=m.id from public.media m where t.slug='install' and m.slug='static-item-install';
update public.related_products t set icon_media_id=m.id from public.media m where t.slug='phone' and m.slug='static-item-related-phone';
update public.related_products t set icon_media_id=m.id from public.media m where t.slug='satellite-dish' and m.slug='static-item-related-satellite-dish';
update public.related_products t set icon_media_id=m.id from public.media m where t.slug='television' and m.slug='static-item-related-television';
update public.our_services t set icon_media_id=m.id from public.media m where t.slug='television-repair' and m.slug='static-item-television-repair';
update public.our_services t set icon_media_id=m.id from public.media m where t.slug='phone-repair' and m.slug='static-item-phone-repair';
update public.our_services t set icon_media_id=m.id from public.media m where t.slug='satellite-dish-repair' and m.slug='static-item-satellite-dish-repair';
update public.our_services t set icon_media_id=m.id from public.media m where t.slug='satellite-dish-installation' and m.slug='static-item-satellite-dish-installation';
update public.our_products t set icon_media_id=m.id from public.media m where t.slug='coaxial-cable' and m.slug='static-item-coaxial-cable';
update public.our_products t set icon_media_id=m.id from public.media m where t.slug='display-protector' and m.slug='static-item-display-protector';
update public.our_products t set icon_media_id=m.id from public.media m where t.slug='earphone' and m.slug='static-item-earphone';
update public.our_products t set icon_media_id=m.id from public.media m where t.slug='hdmi-cable' and m.slug='static-item-hdmi-cable';
update public.our_products t set icon_media_id=m.id from public.media m where t.slug='phone-battery' and m.slug='static-item-phone-battery';
update public.our_products t set icon_media_id=m.id from public.media m where t.slug='phone-charger' and m.slug='static-item-phone-charger';
update public.our_products t set icon_media_id=m.id from public.media m where t.slug='phone-cover' and m.slug='static-item-phone-cover';
update public.our_products t set icon_media_id=m.id from public.media m where t.slug='phone-display' and m.slug='static-item-phone-display';
update public.our_products t set icon_media_id=m.id from public.media m where t.slug='receiver-charger' and m.slug='static-item-receiver-charger';
update public.our_products t set icon_media_id=m.id from public.media m where t.slug='receiver-remote' and m.slug='static-item-receiver-remote';
update public.our_products t set icon_media_id=m.id from public.media m where t.slug='remote-battery' and m.slug='static-item-remote-battery';
update public.our_products t set icon_media_id=m.id from public.media m where t.slug='satellite-lnb' and m.slug='static-item-satellite-lnb';
update public.our_products t set icon_media_id=m.id from public.media m where t.slug='satellite-receiver' and m.slug='static-item-satellite-receiver';
update public.our_products t set icon_media_id=m.id from public.media m where t.slug='tv-led' and m.slug='static-item-tv-led';
update public.our_products t set icon_media_id=m.id from public.media m where t.slug='tv-remote' and m.slug='static-item-tv-remote';
update public.our_products t set icon_media_id=m.id from public.media m where t.slug='tv-stand' and m.slug='static-item-tv-stand';
update public.our_products t set icon_media_id=m.id from public.media m where t.slug='tv-wall-mount' and m.slug='static-item-tv-wall-mount';
update public.workshops t set icon_media_id=m.id from public.media m where t.slug='all-servicing-center' and m.slug='static-item-all-servicing-center';
update public.workshops t set icon_media_id=m.id from public.media m where t.slug='aynul-tv-servicing-center' and m.slug='static-item-aynul-tv-servicing-center';
update public.workshops t set icon_media_id=m.id from public.media m where t.slug='faruk-phone-servicing-center' and m.slug='static-item-faruk-phone-servicing-center';
update public.technicians t set icon_media_id=m.id from public.media m where t.slug='aynul-haque' and m.slug='static-item-aynul-haque';
update public.technicians t set icon_media_id=m.id from public.media m where t.slug='omor-faruk' and m.slug='static-item-omor-faruk';
update public.technicians t set icon_media_id=m.id from public.media m where t.slug='roni-mia' and m.slug='static-item-roni-mia';
update public.contacts t set icon_media_id=m.id from public.media m where t.name='All Servicing Center' and t.type='Phone Number' and m.slug='static-item-all-center-phone';
update public.contacts t set icon_media_id=m.id from public.media m where t.name='All Servicing Center' and t.type='Map' and m.slug='static-item-all-center-map';
update public.contacts t set icon_media_id=m.id from public.media m where t.name='Aynul TV Servicing Center' and t.type='Phone Number' and m.slug='static-item-aynul-center-phone';
update public.contacts t set icon_media_id=m.id from public.media m where t.name='Aynul TV Servicing Center' and t.type='Map' and m.slug='static-item-aynul-center-map';
update public.contacts t set icon_media_id=m.id from public.media m where t.name='Faruk Phone Servicing Center' and t.type='Phone Number' and m.slug='static-item-faruk-center-phone';
update public.contacts t set icon_media_id=m.id from public.media m where t.name='Faruk Phone Servicing Center' and t.type='Map' and m.slug='static-item-faruk-center-map';