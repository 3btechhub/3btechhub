-- Preserve existing content Icon assignments in the central Relation table before removing inline FK columns.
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

-- Relation records must always point to an existing record in the named module.
create or replace function private.validate_relation_references()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  v_exists boolean;
  v_table text;
begin
  v_table := format('%I.%I', 'public', new.source_module);
  execute format('select exists (select 1 from %s where id = $1)', v_table)
    into v_exists using new.source_id;
  if not v_exists then
    raise exception 'Relation source record does not exist: %.%', new.source_module, new.source_id;
  end if;

  v_table := format('%I.%I', 'public', new.target_module);
  execute format('select exists (select 1 from %s where id = $1)', v_table)
    into v_exists using new.target_id;
  if not v_exists then
    raise exception 'Relation target record does not exist: %.%', new.target_module, new.target_id;
  end if;
  return new;
end;
$$;

drop trigger if exists relation_validate_references on public."Relation";
create trigger relation_validate_references
before insert or update on public."Relation"
for each row execute function private.validate_relation_references();

-- Remove relation records automatically when either referenced record is deleted.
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
declare
  v_table text;
  v_tables text[] := array[
    'Audit','Region','Language','Theme','Setting','Service Category',
    'Product Category','Product','Workshop','Technician','Gallery',
    'Photo','Video','Icon','User','Role','Permission'
  ];
begin
  foreach v_table in array v_tables loop
    execute format('drop trigger if exists relation_cleanup_after_delete on public.%I', v_table);
    execute format(
      'create trigger relation_cleanup_after_delete after delete on public.%I for each row execute function private.cleanup_relations_for_record()',
      v_table
    );
  end loop;
end;
$$;

-- All existing Icon references have already been copied into Relation.
alter table public."Service Category" drop constraint if exists what_we_do_icon_fk;
alter table public."Product" drop constraint if exists related_products_icon_fk;
alter table public."Workshop" drop constraint if exists workshops_icon_fk;
alter table public."Technician" drop constraint if exists technicians_icon_fk;

alter table public."Service Category" drop column if exists icon_media_id;
alter table public."Product" drop column if exists icon_media_id;
alter table public."Workshop" drop column if exists icon_media_id;
alter table public."Technician" drop column if exists icon_media_id;
