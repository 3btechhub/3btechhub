with sources as (
 select 'what_we_do'::text as source_type,id as source_id from public.what_we_do
 union all select 'related_products',id from public.related_products
 union all select 'our_services',id from public.our_services
 union all select 'our_products',id from public.our_products
 union all select 'workshop',id from public.workshops
 union all select 'technician',id from public.technicians
 union all select 'contact',id from public.contacts
 union all select 'media',id from public.media where file_type in('Image','Video')
),
templates(source_type,target_type,display_fields,display_order) as (
 values
 ('what_we_do','related_products',array['Name','Icon','Description']::text[],0),
 ('what_we_do','our_services',array['Name','Icon','Description']::text[],1),
 ('what_we_do','media',array['Name','Media','Media Type','Description']::text[],2),

 ('related_products','what_we_do',array['Name','Icon','Description']::text[],0),
 ('related_products','our_services',array['Name','Icon','Description']::text[],1),
 ('related_products','our_products',array['Name','Icon','Description']::text[],2),
 ('related_products','workshop',array['Name','Icon','Description','Location']::text[],3),
 ('related_products','media',array['Name','Media','Media Type','Description']::text[],4),

 ('our_services','what_we_do',array['Name','Icon','Description']::text[],0),
 ('our_services','related_products',array['Name','Icon','Description']::text[],1),
 ('our_services','our_products',array['Name','Icon','Description']::text[],2),
 ('our_services','workshop',array['Name','Icon','Description','Location']::text[],3),
 ('our_services','technician',array['Name','Icon','Description','Skills / Expertise']::text[],4),
 ('our_services','media',array['Name','Media','Media Type','Description']::text[],5),

 ('our_products','related_products',array['Name','Icon','Description']::text[],0),
 ('our_products','our_services',array['Name','Icon','Description']::text[],1),
 ('our_products','workshop',array['Name','Icon','Description','Location']::text[],2),
 ('our_products','media',array['Name','Media','Media Type','Description']::text[],3),

 ('workshop','related_products',array['Name','Icon','Description']::text[],0),
 ('workshop','our_services',array['Name','Icon','Description']::text[],1),
 ('workshop','our_products',array['Name','Icon','Description']::text[],2),
 ('workshop','technician',array['Name','Icon','Description','Skills / Expertise']::text[],3),
 ('workshop','contact',array['Name','Icon','Contact Type','Contact Action']::text[],4),
 ('workshop','media',array['Name','Media','Media Type','Description']::text[],5),

 ('technician','our_services',array['Name','Icon','Description']::text[],0),
 ('technician','workshop',array['Name','Icon','Description','Location']::text[],1),
 ('technician','media',array['Name','Media','Media Type','Description']::text[],2),

 ('contact','workshop',array['Name','Icon','Description','Location']::text[],0),

 ('media','what_we_do',array['Name','Icon','Description']::text[],0),
 ('media','related_products',array['Name','Icon','Description']::text[],1),
 ('media','our_services',array['Name','Icon','Description']::text[],2),
 ('media','our_products',array['Name','Icon','Description']::text[],3),
 ('media','workshop',array['Name','Icon','Description','Location']::text[],4),
 ('media','technician',array['Name','Icon','Description','Skills / Expertise']::text[],5)
)
insert into public.relation_display_configs(source_type,source_id,target_type,display_fields,display_order,is_visible)
select s.source_type,s.source_id,t.target_type,t.display_fields,t.display_order,true
from sources s join templates t on t.source_type=s.source_type
on conflict(source_type,source_id,target_type) do nothing;
