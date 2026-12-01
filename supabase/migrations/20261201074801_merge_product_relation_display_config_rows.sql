begin;
update public.relation_display_configs keep
set display_fields=array(
      select distinct field_name
      from unnest(keep.display_fields || duplicate.display_fields) as field_name
      order by field_name
    ),
    display_order=least(keep.display_order,duplicate.display_order),
    is_visible=keep.is_visible or duplicate.is_visible,
    updated_at=now()
from public.relation_display_configs duplicate
where keep.source_type='workshop'
  and keep.target_type='related_products'
  and duplicate.source_type='workshop'
  and duplicate.target_type='our_products'
  and keep.source_id=duplicate.source_id;
delete from public.relation_display_configs
where source_type='workshop' and target_type='our_products';
commit;