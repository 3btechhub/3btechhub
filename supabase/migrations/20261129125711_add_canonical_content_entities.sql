create table public.what_we_do (like public.services including defaults including constraints including indexes);
create table public.related_products (like public.products including defaults including constraints including indexes);
create table public.our_services (like public.services including defaults including constraints including indexes);
create table public.our_products (like public.products including defaults including constraints including indexes);

alter table public.what_we_do add constraint what_we_do_icon_media_fk foreign key(icon_media_id) references public.media(id) on delete restrict;
alter table public.related_products add constraint related_products_icon_media_fk foreign key(icon_media_id) references public.media(id) on delete restrict;
alter table public.our_services add constraint our_services_icon_media_fk foreign key(icon_media_id) references public.media(id) on delete restrict;
alter table public.our_products add constraint our_products_icon_media_fk foreign key(icon_media_id) references public.media(id) on delete restrict;

insert into public.what_we_do(id,name,slug,description,icon_media_id,created_at,updated_at)
select id,name,slug,description,icon_media_id,created_at,updated_at from public.services on conflict(id) do nothing;

alter table public.what_we_do enable row level security;
alter table public.related_products enable row level security;
alter table public.our_services enable row level security;
alter table public.our_products enable row level security;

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