-- Canonical content entities and data migration for 3B TECH HUB.
create table public.what_we_do (like public.services including all);
create table public.related_products (like public.products including all);
create table public.our_services (like public.services including all);
create table public.our_products (like public.products including all);

alter table public.what_we_do add constraint what_we_do_icon_media_fk foreign key(icon_media_id) references public.media(id) on delete restrict;
alter table public.related_products add constraint related_products_icon_media_fk foreign key(icon_media_id) references public.media(id) on delete restrict;
alter table public.our_services add constraint our_services_icon_media_fk foreign key(icon_media_id) references public.media(id) on delete restrict;
alter table public.our_products add constraint our_products_icon_media_fk foreign key(icon_media_id) references public.media(id) on delete restrict;

alter table public.what_we_do enable row level security;
alter table public.related_products enable row level security;
alter table public.our_services enable row level security;
alter table public.our_products enable row level security;

insert into public.what_we_do(id,name,slug,description,icon_media_id,created_at,updated_at)
select id,name,slug,description,icon_media_id,created_at,updated_at from public.services;

alter table public.related_products disable trigger user;
alter table public.our_products disable trigger user;
insert into public.related_products(id,name,slug,description,icon_media_id,created_at,updated_at)
select id,name,slug,description,icon_media_id,created_at,updated_at from public.products
where lower(name) in ('phone','television','satellite dish');
insert into public.our_products(id,name,slug,description,icon_media_id,created_at,updated_at)
select id,name,slug,description,icon_media_id,created_at,updated_at from public.products
where lower(name) not in ('phone','television','satellite dish');
alter table public.related_products enable trigger user;
alter table public.our_products enable trigger user;

create policy what_we_do_read on public.what_we_do for select to anon,authenticated using(private.can_view_content('what_we_do',id));
create policy what_we_do_insert on public.what_we_do for insert to authenticated with check(private.has_permission('content.what_we_do','Create'));
create policy what_we_do_update on public.what_we_do for update to authenticated using(private.has_permission('content.what_we_do','Update')) with check(private.has_permission('content.what_we_do','Update'));
create policy what_we_do_delete on public.what_we_do for delete to authenticated using(private.has_permission('content.what_we_do','Delete'));
create policy related_products_read on public.related_products for select to anon,authenticated using(private.can_view_content('related_products',id));
create policy related_products_insert on public.related_products for insert to authenticated with check(private.has_permission('content.related_products','Create'));
create policy related_products_update on public.related_products for update to authenticated using(private.has_permission('content.related_products','Update')) with check(private.has_permission('content.related_products','Update'));
create policy related_products_delete on public.related_products for delete to authenticated using(private.has_permission('content.related_products','Delete'));
create policy our_services_read on public.our_services for select to anon,authenticated using(private.can_view_content('our_services',id));
create policy our_services_insert on public.our_services for insert to authenticated with check(private.has_permission('content.our_services','Create'));
create policy our_services_update on public.our_services for update to authenticated using(private.has_permission('content.our_services','Update')) with check(private.has_permission('content.our_services','Update'));
create policy our_services_delete on public.our_services for delete to authenticated using(private.has_permission('content.our_services','Delete'));
create policy our_products_read on public.our_products for select to anon,authenticated using(private.can_view_content('our_products',id));
create policy our_products_insert on public.our_products for insert to authenticated with check(private.has_permission('content.our_products','Create'));
create policy our_products_update on public.our_products for update to authenticated using(private.has_permission('content.our_products','Update')) with check(private.has_permission('content.our_products','Update'));
create policy our_products_delete on public.our_products for delete to authenticated using(private.has_permission('content.our_products','Delete'));

create trigger what_we_do_audit after insert or update or delete on public.what_we_do for each row execute function private.audit_row_change();
create trigger related_products_audit after insert or update or delete on public.related_products for each row execute function private.audit_row_change();
create trigger our_services_audit after insert or update or delete on public.our_services for each row execute function private.audit_row_change();
create trigger our_products_audit after insert or update or delete on public.our_products for each row execute function private.audit_row_change();
create trigger what_we_do_touch_updated_at before update on public.what_we_do for each row execute function private.touch_updated_at();
create trigger related_products_touch_updated_at before update on public.related_products for each row execute function private.touch_updated_at();
create trigger our_services_touch_updated_at before update on public.our_services for each row execute function private.touch_updated_at();
create trigger our_products_touch_updated_at before update on public.our_products for each row execute function private.touch_updated_at();
create trigger what_we_do_require_unique_icon before insert or update on public.what_we_do for each row execute function private.enforce_content_icon();
create trigger related_products_require_unique_icon before insert or update on public.related_products for each row execute function private.enforce_content_icon();
create trigger our_services_require_unique_icon before insert or update on public.our_services for each row execute function private.enforce_content_icon();
create trigger our_products_require_unique_icon before insert or update on public.our_products for each row execute function private.enforce_content_icon();
create trigger what_we_do_release_unique_icon before delete on public.what_we_do for each row execute function private.release_content_icon();
create trigger related_products_release_unique_icon before delete on public.related_products for each row execute function private.release_content_icon();
create trigger our_services_release_unique_icon before delete on public.our_services for each row execute function private.release_content_icon();
create trigger our_products_release_unique_icon before delete on public.our_products for each row execute function private.release_content_icon();
create trigger what_we_do_prevent_referenced_delete before delete on public.what_we_do for each row execute function private.prevent_referenced_entity_delete('what_we_do');
create trigger related_products_prevent_referenced_delete before delete on public.related_products for each row execute function private.prevent_referenced_entity_delete('related_products');
create trigger our_services_prevent_referenced_delete before delete on public.our_services for each row execute function private.prevent_referenced_entity_delete('our_services');
create trigger our_products_prevent_referenced_delete before delete on public.our_products for each row execute function private.prevent_referenced_entity_delete('our_products');

alter table public.content_role_visibility drop constraint content_role_visibility_entity_type_check;
alter table public.content_role_visibility add constraint content_role_visibility_entity_type_check check(entity_type=any(array['service','product','what_we_do','related_products','our_services','our_products','workshop','technician','contact','media']::text[]));
alter table public.content_region_visibility drop constraint content_region_visibility_entity_type_check;
alter table public.content_region_visibility add constraint content_region_visibility_entity_type_check check(entity_type=any(array['service','product','what_we_do','related_products','our_services','our_products','workshop','technician','contact','media']::text[]));
alter table public.relations drop constraint relations_source_type_check;
alter table public.relations add constraint relations_source_type_check check(source_type=any(array['service','product','what_we_do','related_products','our_services','our_products','workshop','technician','contact','media']::text[]));
alter table public.relations drop constraint relations_target_type_check;
alter table public.relations add constraint relations_target_type_check check(target_type=any(array['service','product','what_we_do','related_products','our_services','our_products','workshop','technician','contact','media']::text[]));

insert into public.permissions(name,action) select 'content.our_products',action from public.permissions where name='content.product' on conflict(name,action) do nothing;
insert into public.permissions(name,action) select 'content.our_services',action from public.permissions where name='content.product' on conflict(name,action) do nothing;
insert into public.role_permissions(role_id,permission_id)
select rp.role_id,np.id from public.role_permissions rp join public.permissions op on op.id=rp.permission_id and op.name='content.product'
join public.permissions np on np.name in ('content.our_products','content.our_services') and np.action=op.action on conflict(role_id,permission_id) do nothing;
update public.permissions set name='content.what_we_do',updated_at=now() where name='content.service';
update public.permissions set name='content.related_products',updated_at=now() where name='content.product';

-- Function bodies below are updated in the live migration set to route canonical entity reads and validation.
-- Relations and visibility records are then re-keyed to the canonical entity identifiers.
