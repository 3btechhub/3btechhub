create trigger what_we_do_prevent_referenced_delete before delete on public.what_we_do for each row execute function private.prevent_referenced_entity_delete('what_we_do');
create trigger related_products_prevent_referenced_delete before delete on public.related_products for each row execute function private.prevent_referenced_entity_delete('related_products');
create trigger our_services_prevent_referenced_delete before delete on public.our_services for each row execute function private.prevent_referenced_entity_delete('our_services');
create trigger our_products_prevent_referenced_delete before delete on public.our_products for each row execute function private.prevent_referenced_entity_delete('our_products');

alter table public.content_role_visibility drop constraint content_role_visibility_entity_type_check;
alter table public.content_role_visibility add constraint content_role_visibility_entity_type_check check(entity_type=any(array['what_we_do','related_products','our_services','our_products','workshop','technician','contact','media']::text[]));
alter table public.content_region_visibility drop constraint content_region_visibility_entity_type_check;
alter table public.content_region_visibility add constraint content_region_visibility_entity_type_check check(entity_type=any(array['what_we_do','related_products','our_services','our_products','workshop','technician','contact','media']::text[]));
alter table public.relations drop constraint relations_source_type_check;
alter table public.relations add constraint relations_source_type_check check(source_type=any(array['what_we_do','related_products','our_services','our_products','workshop','technician','contact','media']::text[]));
alter table public.relations drop constraint relations_target_type_check;
alter table public.relations add constraint relations_target_type_check check(target_type=any(array['what_we_do','related_products','our_services','our_products','workshop','technician','contact','media']::text[]));