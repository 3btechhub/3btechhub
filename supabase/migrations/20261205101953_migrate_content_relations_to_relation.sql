insert into public."Relation" (source_module, source_id, target_module, target_id, relation_type)
select 'Service Category', id, 'Icon', icon_media_id, 'Icon'
from public."Service Category" where icon_media_id is not null
union all
select 'Product', id, 'Icon', icon_media_id, 'Icon'
from public."Product" where icon_media_id is not null
union all
select 'Workshop', id, 'Icon', icon_media_id, 'Icon'
from public."Workshop" where icon_media_id is not null
union all
select 'Technician', id, 'Icon', icon_media_id, 'Icon'
from public."Technician" where icon_media_id is not null
on conflict (source_module, source_id, target_module, target_id, relation_type) do nothing;

insert into public."Relation" (source_module, source_id, target_module, target_id, relation_type)
select 'Product Category', pc.id, 'Product', p.id, 'Category'
from public."Product Category" pc
join public."Product" p on
  (pc.slug='television' and p.name in ('LED TV','TV Remote','TV Stand','TV Wall Mount','Remote Battery')) or
  (pc.slug='phone' and p.name in ('Feature Phone','Smartphone','Phone Cover','Phone Display')) or
  (pc.slug='satellite-dish' and p.name in ('Satellite Dish','Satellite LNB','Satellite Receiver','Coaxial Cable','HDMI Cable','Receiver Charger','Receiver Remote')) or
  (pc.slug='security-camera' and p.name in ('Security Camera','Camera DVR','Camera Adapter'))
on conflict (source_module, source_id, target_module, target_id, relation_type) do nothing;
