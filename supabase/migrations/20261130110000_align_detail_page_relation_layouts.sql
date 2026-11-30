-- Align public Detail Page relations with the approved item-specific layouts.
-- Existing relation rows and display settings are retained.
do $$
declare v_constraint record;
begin
 for v_constraint in
  select conname from pg_constraint
  where conrelid='public.relations'::regclass and contype='c'
   and (pg_get_constraintdef(oid) like '%source_type <> target_type%'
     or pg_get_constraintdef(oid) like '%source_type < target_type%')
 loop
  execute format('alter table public.relations drop constraint %I',v_constraint.conname);
 end loop;
 for v_constraint in
  select conname from pg_constraint
  where conrelid='public.relation_display_configs'::regclass and contype='c'
   and pg_get_constraintdef(oid) like '%source_type <> target_type%'
 loop
  execute format('alter table public.relation_display_configs drop constraint %I',v_constraint.conname);
 end loop;
end $$;

create or replace function private.canonicalize_relation()
returns trigger language plpgsql security definer set search_path='' as $function$
declare t text;i uuid;
begin
 if new.source_type=new.target_type then
  if new.source_type<>'media' then
   raise exception 'Relations within the same content type are only allowed for Gallery media.';
  end if;
  if new.source_id=new.target_id then
   raise exception 'A Gallery item cannot be related to itself.';
  end if;
  if new.source_id>new.target_id then
   i:=new.source_id;new.source_id:=new.target_id;new.target_id:=i;
  end if;
 elsif new.source_type>new.target_type then
  t:=new.source_type;i:=new.source_id;
  new.source_type:=new.target_type;new.source_id:=new.target_id;
  new.target_type:=t;new.target_id:=i;
 end if;
 if not private.validate_entity_reference(new.source_type,new.source_id)
  or not private.validate_entity_reference(new.target_type,new.target_id) then
  raise exception 'Relation source or target does not exist.';
 end if;
 return new;
end $function$;

create or replace function private.validate_relation_display_config()
returns trigger language plpgsql security definer set search_path to '' as $function$
declare v_allowed boolean:=false;
begin
 if not private.validate_entity_reference(new.source_type,new.source_id) then
  raise exception 'Relation display configuration source does not exist.';
 end if;
 if new.source_type=new.target_type then
  v_allowed:=new.source_type='media';
 else
  case new.source_type
   when 'what_we_do' then v_allowed:=new.target_type=any(array['related_products','workshop','technician','media']);
   when 'related_products' then v_allowed:=new.target_type=any(array['what_we_do','workshop','technician','media']);
   when 'our_services' then v_allowed:=new.target_type=any(array['workshop','technician','media']);
   when 'our_products' then v_allowed:=new.target_type=any(array['workshop','technician','media']);
   when 'workshop' then v_allowed:=new.target_type=any(array['related_products','our_services','technician','contact','media']);
   when 'technician' then v_allowed:=new.target_type=any(array['our_services','workshop','media']);
   when 'contact' then v_allowed:=new.target_type='workshop';
   when 'media' then v_allowed:=new.target_type=any(array['what_we_do','related_products','our_products','workshop','technician']);
  end case;
 end if;
 if not v_allowed then raise exception 'This cross-module relation is not allowed.'; end if;
 return new;
end $function$;

-- Add display defaults for newly supported target groups without overwriting existing choices.
with sources as (
 select 'what_we_do'::text source_type,id source_id from public.what_we_do
 union all select 'related_products',id from public.related_products
 union all select 'our_products',id from public.our_products
 union all select 'media',id from public.media where file_type in('Image','Video')
),
templates(source_type,target_type,display_fields,display_order) as (
 values
 ('what_we_do','workshop',array['Name','Icon','Description','Location']::text[],1),
 ('what_we_do','technician',array['Name','Icon','Description','Skills / Expertise']::text[],2),
 ('related_products','technician',array['Name','Icon','Description','Skills / Expertise']::text[],2),
 ('our_products','technician',array['Name','Icon','Description','Skills / Expertise']::text[],1),
 ('media','media',array['Name','Media','Media Type','Description']::text[],6)
)
insert into public.relation_display_configs(source_type,source_id,target_type,display_fields,display_order,is_visible)
select s.source_type,s.source_id,t.target_type,t.display_fields,t.display_order,true
from sources s join templates t on t.source_type=s.source_type
on conflict(source_type,source_id,target_type) do nothing;

-- Workshop detail cards show contact actions only, not raw contact values.
update public.relation_display_configs
set display_fields=array['Contact Action']::text[]
where source_type='workshop' and target_type='contact';
