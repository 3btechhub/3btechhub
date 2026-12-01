begin;
insert into public.content_role_visibility(entity_type,entity_id,role_id)
select 'service',s.id,r.id from public.what_we_do s cross join public.roles r
where s.name in ('Maintenance','Home Delivery') and r.name in ('Visitor','Member','Admin','Owner')
on conflict do nothing;
insert into public.content_region_visibility(entity_type,entity_id,region_id)
select 'service',s.id,g.id from public.what_we_do s cross join public.regions g
where s.name in ('Maintenance','Home Delivery') and g.slug='global'
on conflict do nothing;
insert into public.content_role_visibility(entity_type,entity_id,role_id)
select 'product',p.id,r.id from public.related_products p cross join public.roles r
where p.name='Security Camera' and r.name in ('Visitor','Member','Admin','Owner')
on conflict do nothing;
insert into public.content_region_visibility(entity_type,entity_id,region_id)
select 'product',p.id,g.id from public.related_products p cross join public.regions g
where p.name='Security Camera' and g.slug='global'
on conflict do nothing;
commit;