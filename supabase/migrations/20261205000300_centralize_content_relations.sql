-- Migrate and centralize all existing content-to-Icon references.
-- Product Category-to-Product relations were also copied into Relation separately.
alter table public."Relation"
  drop constraint if exists relation_source_module_allowed,
  drop constraint if exists relation_target_module_allowed;

alter table public."Relation"
  add constraint relation_source_module_allowed check (
    source_module in ('Audit','Region','Language','Theme','Setting','Relation','Service Category','Product Category','Product','Workshop','Technician','Gallery','Photo','Video','Icon','User','Role','Permission')
  ),
  add constraint relation_target_module_allowed check (
    target_module in ('Audit','Region','Language','Theme','Setting','Relation','Service Category','Product Category','Product','Workshop','Technician','Gallery','Photo','Video','Icon','User','Role','Permission')
  );

-- Copy all pre-existing content Icon assignments into Relation before dropping inline columns.
insert into public."Relation" (source_module, source_id, target_module, target_id, relation_type)
select 'Service Category', id, 'Icon', icon_media_id, 'Icon' from public."Service Category" where icon_media_id is not null
union all
select 'Product', id, 'Icon', icon_media_id, 'Icon' from public."Product" where icon_media_id is not null
union all
select 'Workshop', id, 'Icon', icon_media_id, 'Icon' from public."Workshop" where icon_media_id is not null
union all
select 'Technician', id, 'Icon', icon_media_id, 'Icon' from public."Technician" where icon_media_id is not null
on conflict (source_module, source_id, target_module, target_id, relation_type) do nothing;

-- Transfer the current Product Category-to-Product associations into Relation.
insert into public."Relation" (source_module, source_id, target_module, target_id, relation_type)
select 'Product Category', pc.id, 'Product', p.id, 'Category'
from public."Product Category" pc
join public."Product" p on
  (pc.slug='television' and p.name in ('LED TV','TV Remote','TV Stand','TV Wall Mount','Remote Battery')) or
  (pc.slug='phone' and p.name in ('Feature Phone','Smartphone','Phone Cover','Phone Display')) or
  (pc.slug='satellite-dish' and p.name in ('Satellite Dish','Satellite LNB','Satellite Receiver','Coaxial Cable','HDMI Cable','Receiver Charger','Receiver Remote')) or
  (pc.slug='security-camera' and p.name in ('Security Camera','Camera DVR','Camera Adapter'))
on conflict (source_module, source_id, target_module, target_id, relation_type) do nothing;

drop policy if exists relation_public_read on public."Relation";
create policy relation_public_read
on public."Relation"
for select
to anon, authenticated
using (
  private.current_user_is_admin_or_owner()
  or (
    source_module in ('Service Category','Product Category','Product','Workshop','Technician','Gallery')
    and target_module in ('Service Category','Product Category','Product','Workshop','Technician','Gallery','Icon')
  )
);

create or replace function private.validate_relation_references()
returns trigger
language plpgsql
set search_path = ''
as $$
declare v_exists boolean; v_table text;
begin
  v_table := format('%I.%I', 'public', new.source_module);
  execute format('select exists (select 1 from %s where id = $1)', v_table) into v_exists using new.source_id;
  if not v_exists then raise exception 'Relation source record does not exist: %.%', new.source_module, new.source_id; end if;
  v_table := format('%I.%I', 'public', new.target_module);
  execute format('select exists (select 1 from %s where id = $1)', v_table) into v_exists using new.target_id;
  if not v_exists then raise exception 'Relation target record does not exist: %.%', new.target_module, new.target_id; end if;
  return new;
end;
$$;

drop trigger if exists relation_validate_references on public."Relation";
create trigger relation_validate_references before insert or update on public."Relation"
for each row execute function private.validate_relation_references();

create or replace function private.cleanup_relations_for_record()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  delete from public."Relation"
  where (source_module = TG_TABLE_NAME and source_id = old.id)
     or (target_module = TG_TABLE_NAME and target_id = old.id);
  return old;
end;
$$;

do $$
declare v_table text;
begin
  foreach v_table in array array[
    'Audit','Region','Language','Theme','Setting','Service Category',
    'Product Category','Product','Workshop','Technician','Gallery',
    'Photo','Video','Icon','User','Role','Permission'
  ] loop
    execute format('drop trigger if exists relation_cleanup_after_delete on public.%I', v_table);
    execute format('create trigger relation_cleanup_after_delete after delete on public.%I for each row execute function private.cleanup_relations_for_record()', v_table);
  end loop;
end;
$$;

alter table public."Service Category" drop constraint if exists what_we_do_icon_fk;
alter table public."Product" drop constraint if exists related_products_icon_fk;
alter table public."Workshop" drop constraint if exists workshops_icon_fk;
alter table public."Technician" drop constraint if exists technicians_icon_fk;

alter table public."Service Category" drop column if exists icon_media_id;
alter table public."Product" drop column if exists icon_media_id;
alter table public."Workshop" drop column if exists icon_media_id;
alter table public."Technician" drop column if exists icon_media_id;
