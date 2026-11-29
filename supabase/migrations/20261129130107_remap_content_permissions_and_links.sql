insert into public.permissions(name,action) select 'content.our_products',p.action from public.permissions p where p.name='content.product' on conflict(name,action) do nothing;
insert into public.permissions(name,action) select 'content.our_services',p.action from public.permissions p where p.name='content.product' on conflict(name,action) do nothing;
insert into public.role_permissions(role_id,permission_id)
select rp.role_id,np.id from public.role_permissions rp
join public.permissions op on op.id=rp.permission_id and op.name='content.product'
join public.permissions np on np.name in ('content.our_products','content.our_services') and np.action=op.action
on conflict(role_id,permission_id) do nothing;
update public.permissions set name='content.what_we_do',updated_at=now() where name='content.service';
update public.permissions set name='content.related_products',updated_at=now() where name='content.product';
update public.content_role_visibility set entity_type='what_we_do' where entity_type='service';
update public.content_role_visibility set entity_type=case when exists(select 1 from public.related_products x where x.id=entity_id) then 'related_products' else 'our_products' end where entity_type='product';
update public.content_region_visibility set entity_type='what_we_do' where entity_type='service';
update public.content_region_visibility set entity_type=case when exists(select 1 from public.related_products x where x.id=entity_id) then 'related_products' else 'our_products' end where entity_type='product';
update public.relations set source_type='what_we_do' where source_type='service';
update public.relations set target_type='what_we_do' where target_type='service';
update public.relations set source_type=case when exists(select 1 from public.related_products x where x.id=source_id) then 'related_products' else 'our_products' end where source_type='product';
update public.relations set target_type=case when exists(select 1 from public.related_products x where x.id=target_id) then 'related_products' else 'our_products' end where target_type='product';