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

grant select on public.what_we_do,public.related_products,public.our_services,public.our_products to anon,authenticated;
grant insert,update,delete on public.what_we_do,public.related_products,public.our_services,public.our_products to authenticated;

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

create or replace function private.validate_entity_reference(p_type text,p_id uuid)
returns boolean language plpgsql stable security definer set search_path to '' as $function$
declare v_exists boolean:=false;
begin
 case p_type
  when 'what_we_do' then execute 'select exists(select 1 from public.what_we_do where id=$1)' into v_exists using p_id;
  when 'related_products' then execute 'select exists(select 1 from public.related_products where id=$1)' into v_exists using p_id;
  when 'our_services' then execute 'select exists(select 1 from public.our_services where id=$1)' into v_exists using p_id;
  when 'our_products' then execute 'select exists(select 1 from public.our_products where id=$1)' into v_exists using p_id;
  when 'workshop' then execute 'select exists(select 1 from public.workshops where id=$1)' into v_exists using p_id;
  when 'technician' then execute 'select exists(select 1 from public.technicians where id=$1)' into v_exists using p_id;
  when 'contact' then execute 'select exists(select 1 from public.contacts where id=$1)' into v_exists using p_id;
  when 'media' then execute 'select exists(select 1 from public.media where id=$1)' into v_exists using p_id;
  else return false;
 end case;
 return coalesce(v_exists,false);
end $function$;

create or replace function private.can_view_public_content(p_entity_type text,p_entity_id uuid,p_region_slug text default 'global')
returns boolean language plpgsql stable security definer set search_path to '' as $function$
declare v_role text:=private.effective_role_name(); v_region_slug text:=lower(coalesce(nullif(p_region_slug,''),'global')); v_has_region_rules boolean;
begin
 if p_entity_type not in ('what_we_do','related_products','our_services','our_products','workshop','technician','contact','media') then return false; end if;
 if not private.has_permission('content.'||p_entity_type,'View') then return false; end if;
 if not exists(select 1 from public.content_role_visibility v join public.roles r on r.id=v.role_id where v.entity_type=p_entity_type and v.entity_id=p_entity_id and r.name=v_role) then return false; end if;
 if v_region_slug='global' then return true; end if;
 select exists(select 1 from public.content_region_visibility v where v.entity_type=p_entity_type and v.entity_id=p_entity_id) into v_has_region_rules;
 if not v_has_region_rules then return true; end if;
 return exists(select 1 from public.content_region_visibility v join public.regions g on g.id=v.region_id where v.entity_type=p_entity_type and v.entity_id=p_entity_id and (g.slug='global' or g.slug=v_region_slug));
end $function$;

create or replace function private.get_visible_content(p_region_slug text default 'global')
returns table(entity_type text,item jsonb) language sql stable security definer set search_path to '' as $function$
 select 'what_we_do'::text,to_jsonb(x) from public.what_we_do x where private.can_view_public_content('what_we_do',x.id,p_region_slug)
 union all select 'related_products'::text,to_jsonb(x) from public.related_products x where private.can_view_public_content('related_products',x.id,p_region_slug)
 union all select 'our_services'::text,to_jsonb(x) from public.our_services x where private.can_view_public_content('our_services',x.id,p_region_slug)
 union all select 'our_products'::text,to_jsonb(x) from public.our_products x where private.can_view_public_content('our_products',x.id,p_region_slug)
 union all select 'workshop'::text,to_jsonb(x) from public.workshops x where private.can_view_public_content('workshop',x.id,p_region_slug)
 union all select 'technician'::text,to_jsonb(x) from public.technicians x where private.can_view_public_content('technician',x.id,p_region_slug)
 union all select 'contact'::text,to_jsonb(x) from public.contacts x where private.can_view_public_content('contact',x.id,p_region_slug)
 union all select 'media'::text,to_jsonb(x) from public.media x where private.can_view_public_content('media',x.id,p_region_slug);
$function$;

create or replace function private.get_visible_content_record(p_entity_type text,p_entity_id uuid,p_region_slug text default 'global')
returns jsonb language plpgsql stable security definer set search_path to '' as $function$
declare v_item jsonb;
begin
 if not private.can_view_public_content(p_entity_type,p_entity_id,p_region_slug) then return null; end if;
 case p_entity_type
  when 'what_we_do' then select to_jsonb(x) into v_item from public.what_we_do x where x.id=p_entity_id;
  when 'related_products' then select to_jsonb(x) into v_item from public.related_products x where x.id=p_entity_id;
  when 'our_services' then select to_jsonb(x) into v_item from public.our_services x where x.id=p_entity_id;
  when 'our_products' then select to_jsonb(x) into v_item from public.our_products x where x.id=p_entity_id;
  when 'workshop' then select to_jsonb(x) into v_item from public.workshops x where x.id=p_entity_id;
  when 'technician' then select to_jsonb(x) into v_item from public.technicians x where x.id=p_entity_id;
  when 'contact' then select to_jsonb(x) into v_item from public.contacts x where x.id=p_entity_id;
  when 'media' then select to_jsonb(x) into v_item from public.media x where x.id=p_entity_id;
  else return null;
 end case;
 return v_item;
end $function$;

create or replace function private.get_visible_record_context(p_entity_type text,p_entity_id uuid,p_region_slug text default 'global')
returns jsonb language plpgsql stable security definer set search_path to '' as $function$
declare v_record jsonb; v_related jsonb;
begin
 if not private.can_view_public_content(p_entity_type,p_entity_id,p_region_slug) then return null; end if;
 v_record:=private.get_visible_content_record(p_entity_type,p_entity_id,p_region_slug);
 select coalesce(jsonb_agg(jsonb_build_object('entity_type',rel.other_type,'item',private.get_visible_content_record(rel.other_type,rel.other_id,p_region_slug)) order by rel.other_type),'[]'::jsonb)
 into v_related from (
  select case when r.source_type=p_entity_type and r.source_id=p_entity_id then r.target_type else r.source_type end other_type,
         case when r.source_type=p_entity_type and r.source_id=p_entity_id then r.target_id else r.source_id end other_id
  from public.relations r
  where (r.source_type=p_entity_type and r.source_id=p_entity_id) or (r.target_type=p_entity_type and r.target_id=p_entity_id)
 ) rel
 where private.get_visible_content_record(rel.other_type,rel.other_id,p_region_slug) is not null;
 return jsonb_build_object('record',v_record,'related',v_related);
end $function$;

update public.content_role_visibility set entity_type='what_we_do' where entity_type='service';
update public.content_role_visibility set entity_type=case when exists(select 1 from public.related_products x where x.id=entity_id) then 'related_products' else 'our_products' end where entity_type='product';
update public.content_region_visibility set entity_type='what_we_do' where entity_type='service';
update public.content_region_visibility set entity_type=case when exists(select 1 from public.related_products x where x.id=entity_id) then 'related_products' else 'our_products' end where entity_type='product';
update public.relations set source_type='what_we_do' where source_type='service';
update public.relations set target_type='what_we_do' where target_type='service';
update public.relations set source_type=case when exists(select 1 from public.related_products x where x.id=source_id) then 'related_products' else 'our_products' end where source_type='product';
update public.relations set target_type=case when exists(select 1 from public.related_products x where x.id=target_id) then 'related_products' else 'our_products' end where target_type='product';

alter table public.content_role_visibility drop constraint content_role_visibility_entity_type_check;
alter table public.content_role_visibility add constraint content_role_visibility_entity_type_check check(entity_type=any(array['what_we_do','related_products','our_services','our_products','workshop','technician','contact','media']::text[]));
alter table public.content_region_visibility drop constraint content_region_visibility_entity_type_check;
alter table public.content_region_visibility add constraint content_region_visibility_entity_type_check check(entity_type=any(array['what_we_do','related_products','our_services','our_products','workshop','technician','contact','media']::text[]));
alter table public.relations drop constraint relations_source_type_check;
alter table public.relations add constraint relations_source_type_check check(source_type=any(array['what_we_do','related_products','our_services','our_products','workshop','technician','contact','media']::text[]));
alter table public.relations drop constraint relations_target_type_check;
alter table public.relations add constraint relations_target_type_check check(target_type=any(array['what_we_do','related_products','our_services','our_products','workshop','technician','contact','media']::text[]));

create or replace function private.protect_dynamic_catalog_references()
returns trigger language plpgsql security definer set search_path to '' as $function$
begin
 if tg_table_name='roles' then
  if tg_op='UPDATE' and new.name is distinct from old.name then
   raise exception 'Role names are stable identifiers and cannot be changed';
  end if;
  if tg_op='DELETE' and exists(select 1 from public.content_role_visibility where role_id=old.id) then
   raise exception 'Role is used by content visibility and cannot be deleted';
  end if;
 elsif tg_table_name='regions' then
  if tg_op='UPDATE' and new.slug is distinct from old.slug then
   raise exception 'Region slugs are stable identifiers and cannot be changed';
  end if;
  if tg_op='DELETE' and exists(select 1 from public.content_region_visibility where region_id=old.id) then
   raise exception 'Region is used by content visibility and cannot be deleted';
  end if;
 end if;
 if tg_op='DELETE' then return old; else return new; end if;
end $function$;

drop table public.services;
drop table public.products;
