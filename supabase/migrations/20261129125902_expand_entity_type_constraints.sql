alter table public.content_role_visibility drop constraint content_role_visibility_entity_type_check;
alter table public.content_role_visibility add constraint content_role_visibility_entity_type_check check(entity_type=any(array['service','product','what_we_do','related_products','our_services','our_products','workshop','technician','contact','media']::text[]));
alter table public.content_region_visibility drop constraint content_region_visibility_entity_type_check;
alter table public.content_region_visibility add constraint content_region_visibility_entity_type_check check(entity_type=any(array['service','product','what_we_do','related_products','our_services','our_products','workshop','technician','contact','media']::text[]));
alter table public.relations drop constraint relations_source_type_check;
alter table public.relations add constraint relations_source_type_check check(source_type=any(array['service','product','what_we_do','related_products','our_services','our_products','workshop','technician','contact','media']::text[]));
alter table public.relations drop constraint relations_target_type_check;
alter table public.relations add constraint relations_target_type_check check(target_type=any(array['service','product','what_we_do','related_products','our_services','our_products','workshop','technician','contact','media']::text[]));