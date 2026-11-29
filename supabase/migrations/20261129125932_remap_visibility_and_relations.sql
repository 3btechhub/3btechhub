update public.content_role_visibility set entity_type='what_we_do' where entity_type='service';
update public.content_role_visibility set entity_type=case when exists(select 1 from public.related_products x where x.id=entity_id) then 'related_products' else 'our_products' end where entity_type='product';
update public.content_region_visibility set entity_type='what_we_do' where entity_type='service';
update public.content_region_visibility set entity_type=case when exists(select 1 from public.related_products x where x.id=entity_id) then 'related_products' else 'our_products' end where entity_type='product';
update public.relations set source_type='what_we_do' where source_type='service';
update public.relations set target_type='what_we_do' where target_type='service';
update public.relations set source_type=case when exists(select 1 from public.related_products x where x.id=source_id) then 'related_products' else 'our_products' end where source_type='product';
update public.relations set target_type=case when exists(select 1 from public.related_products x where x.id=target_id) then 'related_products' else 'our_products' end where target_type='product';