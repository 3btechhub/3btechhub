begin;
alter table public.relations drop constraint relations_source_type_check;
alter table public.relations drop constraint relations_target_type_check;
alter table public.content_role_visibility drop constraint content_role_visibility_entity_type_check;
alter table public.content_region_visibility drop constraint content_region_visibility_entity_type_check;
alter table public.relation_display_configs drop constraint relation_display_configs_source_type_check;
alter table public.relation_display_configs drop constraint relation_display_configs_target_type_check;

update private.content_icon_assignments set entity_type='related_products' where entity_type='our_products';
delete from private.content_icon_assignments where entity_type in ('our_services','contacts');

update public.workshops w set map_url=coalesce(nullif(w.map_url,''),c.value)
from public.contacts c where c.type='Map' and c.name=w.name;
update public.technicians t set phone_number=coalesce(nullif(t.phone_number,''),c.value)
from public.contacts c
join public.relations cw on cw.source_type='contact' and cw.source_id=c.id and cw.target_type='workshop'
join public.relations tw on tw.source_type='technician' and tw.target_type='workshop' and tw.target_id=cw.target_id
where c.type='Phone Number' and t.id=tw.source_id;

insert into public.related_products(id,name,slug,description,created_at,updated_at,icon_media_id)
select id,name,slug,description,created_at,updated_at,icon_media_id from public.our_products
on conflict do nothing;

delete from public.relations where source_type in ('our_services','contact') or target_type in ('our_services','contact');
update public.relations
set source_type=case source_type when 'what_we_do' then 'service' when 'related_products' then 'product' when 'our_products' then 'product' else source_type end,
    target_type=case target_type when 'what_we_do' then 'service' when 'related_products' then 'product' when 'our_products' then 'product' else target_type end;

delete from public.content_role_visibility where entity_type in ('our_services','contact');
update public.content_role_visibility
set entity_type=case entity_type when 'what_we_do' then 'service' when 'related_products' then 'product' when 'our_products' then 'product' else entity_type end;
delete from public.content_region_visibility where entity_type in ('our_services','contact');
update public.content_region_visibility
set entity_type=case entity_type when 'what_we_do' then 'service' when 'related_products' then 'product' when 'our_products' then 'product' else entity_type end;

delete from public.relation_display_configs where source_type in ('our_services','contact') or target_type in ('our_services','contact');
update public.relation_display_configs
set source_type=case source_type when 'what_we_do' then 'service' when 'related_products' then 'product' when 'our_products' then 'product' else source_type end,
    target_type=case target_type when 'what_we_do' then 'service' when 'related_products' then 'product' when 'our_products' then 'product' else target_type end;

delete from public.role_permissions where permission_id in (select id from public.permissions where name in ('content.our_services','content.our_products','content.contact'));
delete from public.permissions where name in ('content.our_services','content.our_products','content.contact');
update public.permissions set name='content.service' where name='content.what_we_do';
update public.permissions set name='content.product' where name='content.related_products';

alter policy what_we_do_read on public.what_we_do using (private.can_view_content('service',id));
alter policy what_we_do_insert on public.what_we_do with check (private.has_permission('content.service','Create'));
alter policy what_we_do_update on public.what_we_do using (private.has_permission('content.service','Update')) with check (private.has_permission('content.service','Update'));
alter policy what_we_do_delete on public.what_we_do using (private.has_permission('content.service','Delete'));
alter policy related_products_read on public.related_products using (private.can_view_content('product',id));
alter policy related_products_insert on public.related_products with check (private.has_permission('content.product','Create'));
alter policy related_products_update on public.related_products using (private.has_permission('content.product','Update')) with check (private.has_permission('content.product','Update'));
alter policy related_products_delete on public.related_products using (private.has_permission('content.product','Delete'));

create or replace function private.can_view_content(p_entity_type text,p_entity_id uuid)
returns boolean language plpgsql stable security definer set search_path to ''
as $function$
declare v_role text:=private.effective_role_name(); v_permission text; v_region uuid; v_region_slug text; v_role_ok boolean; v_region_rules boolean; v_region_ok boolean;
begin
 v_permission:=case p_entity_type when 'service' then 'content.service' when 'product' then 'content.product' when 'workshop' then 'content.workshop' when 'technician' then 'content.technician' when 'media' then 'content.media' else null end;
 if v_permission is null or not private.has_permission(v_permission,'View') then return false; end if;
 if v_role in ('Owner','Admin') then return true; end if;
 select region_id into v_region from public.profiles where id=auth.uid() and status='active';
 if v_region is null then
  begin v_region_slug:=lower(coalesce((nullif(current_setting('request.headers',true),'')::jsonb)->>'x-region-slug','global'));
  exception when others then v_region_slug:='global'; end;
  select id into v_region from public.regions where slug=v_region_slug limit 1;
 end if;
 select exists(select 1 from public.content_role_visibility v join public.roles r on r.id=v.role_id where v.entity_type=p_entity_type and v.entity_id=p_entity_id and r.name=v_role) into v_role_ok;
 if not v_role_ok then return false; end if;
 select exists(select 1 from public.content_region_visibility v where v.entity_type=p_entity_type and v.entity_id=p_entity_id) into v_region_rules;
 if not v_region_rules then return true; end if;
 select exists(select 1 from public.content_region_visibility v join public.regions g on g.id=v.region_id where v.entity_type=p_entity_type and v.entity_id=p_entity_id and (g.slug='global' or (v_region is not null and v.region_id=v_region))) into v_region_ok;
 return v_region_ok;
end $function$;

create or replace function private.can_view_public_content(p_entity_type text,p_entity_id uuid,p_region_slug text default 'global')
returns boolean language plpgsql stable security definer set search_path to ''
as $function$
declare v_role text:=private.effective_role_name(); v_region_slug text:=lower(coalesce(nullif(p_region_slug,''),'global')); v_permission text; v_has_region_rules boolean;
begin
 v_permission:=case p_entity_type when 'service' then 'content.service' when 'product' then 'content.product' when 'workshop' then 'content.workshop' when 'technician' then 'content.technician' when 'media' then 'content.media' else null end;
 if v_permission is null or not private.has_permission(v_permission,'View') then return false; end if;
 if not exists(select 1 from public.content_role_visibility v join public.roles r on r.id=v.role_id where v.entity_type=p_entity_type and v.entity_id=p_entity_id and r.name=v_role) then return false; end if;
 if v_region_slug='global' then return true; end if;
 select exists(select 1 from public.content_region_visibility v where v.entity_type=p_entity_type and v.entity_id=p_entity_id) into v_has_region_rules;
 if not v_has_region_rules then return true; end if;
 return exists(select 1 from public.content_region_visibility v join public.regions g on g.id=v.region_id where v.entity_type=p_entity_type and v.entity_id=p_entity_id and (g.slug='global' or g.slug=v_region_slug));
end $function$;

create or replace function private.validate_entity_reference(p_type text,p_id uuid)
returns boolean language plpgsql stable security definer set search_path to ''
as $function$
declare v_exists boolean:=false;
begin
 case p_type
  when 'service' then execute 'select exists(select 1 from public.what_we_do where id=$1)' into v_exists using p_id;
  when 'product' then execute 'select exists(select 1 from public.related_products where id=$1)' into v_exists using p_id;
  when 'workshop' then execute 'select exists(select 1 from public.workshops where id=$1)' into v_exists using p_id;
  when 'technician' then execute 'select exists(select 1 from public.technicians where id=$1)' into v_exists using p_id;
  when 'media' then execute 'select exists(select 1 from public.media where id=$1)' into v_exists using p_id;
  else return false;
 end case;
 return coalesce(v_exists,false);
end $function$;

create or replace function private.canonicalize_relation()
returns trigger language plpgsql security definer set search_path to ''
as $function$
declare t text; i uuid;
begin
 if new.source_type=new.target_type then
  if new.source_type not in ('media','product') then raise exception 'Same-type relations are only allowed for Product or Gallery media.'; end if;
  if new.source_id=new.target_id then raise exception 'A content record cannot be related to itself.'; end if;
  if new.source_type='media' and new.source_id>new.target_id then i:=new.source_id;new.source_id:=new.target_id;new.target_id:=i; end if;
 elsif new.source_type>new.target_type then
  t:=new.source_type;i:=new.source_id;new.source_type:=new.target_type;new.source_id:=new.target_id;new.target_type:=t;new.target_id:=i;
 end if;
 if not private.validate_entity_reference(new.source_type,new.source_id) or not private.validate_entity_reference(new.target_type,new.target_id) then
  raise exception 'Relation source or target does not exist.';
 end if;
 return new;
end $function$;

create or replace function private.get_visible_content(p_region_slug text default 'global')
returns table(entity_type text,item jsonb) language sql stable security definer set search_path to ''
as $function$
 select 'service'::text,to_jsonb(x) from public.what_we_do x where private.can_view_public_content('service',x.id,p_region_slug)
 union all select 'product'::text,to_jsonb(x) from public.related_products x where private.can_view_public_content('product',x.id,p_region_slug)
 union all select 'workshop'::text,to_jsonb(x) from public.workshops x where private.can_view_public_content('workshop',x.id,p_region_slug)
 union all select 'technician'::text,to_jsonb(x) from public.technicians x where private.can_view_public_content('technician',x.id,p_region_slug)
 union all select 'media'::text,to_jsonb(x) from public.media x where private.can_view_public_content('media',x.id,p_region_slug);
$function$;

create or replace function private.get_visible_content_record(p_entity_type text,p_entity_id uuid,p_region_slug text default 'global')
returns jsonb language plpgsql stable security definer set search_path to ''
as $function$
declare v_item jsonb;
begin
 if not private.can_view_public_content(p_entity_type,p_entity_id,p_region_slug) then return null; end if;
 case p_entity_type
  when 'service' then select to_jsonb(x) into v_item from public.what_we_do x where x.id=p_entity_id;
  when 'product' then select to_jsonb(x) into v_item from public.related_products x where x.id=p_entity_id;
  when 'workshop' then select to_jsonb(x) into v_item from public.workshops x where x.id=p_entity_id;
  when 'technician' then select to_jsonb(x) into v_item from public.technicians x where x.id=p_entity_id;
  when 'media' then select to_jsonb(x) into v_item from public.media x where x.id=p_entity_id;
  else return null;
 end case;
 return v_item;
end $function$;

create or replace function public.get_visible_home_relations(p_region_slug text default 'global')
returns table(category_id uuid,target_type text,target_id uuid,display_order integer)
language sql stable security definer set search_path to ''
as $function$
 select case when r.source_type='service' then r.source_id else r.target_id end,
        case when r.source_type='service' then r.target_type else r.source_type end,
        case when r.source_type='service' then r.target_id else r.source_id end,
        c.display_order
 from public.relations r
 join public.relation_display_configs c on c.source_type='service'
  and c.source_id=case when r.source_type='service' then r.source_id else r.target_id end
  and c.target_type=case when r.source_type='service' then r.target_type else r.source_type end
  and c.is_visible=true
 where (r.source_type='service' or r.target_type='service')
  and private.can_view_public_content('service',case when r.source_type='service' then r.source_id else r.target_id end,p_region_slug)
  and private.get_visible_content_record(case when r.source_type='service' then r.target_type else r.source_type end,case when r.source_type='service' then r.target_id else r.source_id end,p_region_slug) is not null
 order by 1,4,2,3;
$function$;

create or replace function public.get_visible_home_product_relations(p_region_slug text default 'global')
returns table(family_id uuid,product_id uuid,display_order integer)
language sql stable security definer set search_path to ''
as $function$
 select r.target_id,r.source_id,c.display_order
 from public.relations r
 join public.relation_display_configs c on c.source_type='product' and c.source_id=r.source_id and c.target_type='product' and c.is_visible=true
 where r.source_type='product' and r.target_type='product'
  and private.can_view_public_content('product',r.source_id,p_region_slug)
  and private.can_view_public_content('product',r.target_id,p_region_slug)
 order by r.target_id,c.display_order,r.source_id;
$function$;

create or replace function private.validate_relation_display_config()
returns trigger language plpgsql security definer set search_path to ''
as $function$
declare v_allowed boolean:=false;
begin
 if not private.validate_entity_reference(new.source_type,new.source_id) then raise exception 'Relation display configuration source does not exist.'; end if;
 if new.source_type=new.target_type then v_allowed:=new.source_type=any(array['product','media']::text[]);
 else
  case new.source_type
   when 'service' then v_allowed:=new.target_type=any(array['product','workshop','technician','media']::text[]);
   when 'product' then v_allowed:=new.target_type=any(array['service','product','workshop','technician','media']::text[]);
   when 'workshop' then v_allowed:=new.target_type=any(array['product','technician','media']::text[]);
   when 'technician' then v_allowed:=new.target_type=any(array['service','product','workshop','media']::text[]);
   when 'media' then v_allowed:=new.target_type=any(array['service','product','workshop','technician']::text[]);
  end case;
 end if;
 if not v_allowed then raise exception 'This cross-module relation is not allowed.'; end if;
 return new;
end $function$;

alter table public.relations add constraint relations_source_type_check check (source_type=any(array['service','product','workshop','technician','media']::text[]));
alter table public.relations add constraint relations_target_type_check check (target_type=any(array['service','product','workshop','technician','media']::text[]));
alter table public.content_role_visibility add constraint content_role_visibility_entity_type_check check (entity_type=any(array['service','product','workshop','technician','media']::text[]));
alter table public.content_region_visibility add constraint content_region_visibility_entity_type_check check (entity_type=any(array['service','product','workshop','technician','media']::text[]));
alter table public.relation_display_configs add constraint relation_display_configs_source_type_check check (source_type=any(array['service','product','workshop','technician','media']::text[]));
alter table public.relation_display_configs add constraint relation_display_configs_target_type_check check (target_type=any(array['service','product','workshop','technician','media']::text[]));

drop table public.our_services;
drop table public.our_products;
drop table public.contacts;
commit;
grant execute on function public.get_visible_home_product_relations(text) to anon,authenticated;