create or replace function private.validate_entity_reference(p_type text,p_id uuid)
returns boolean language plpgsql stable security definer set search_path to ''
as $function$
declare v_exists boolean:=false;
begin
 case p_type
  when 'service' then execute 'select exists(select 1 from public.what_we_do where id=$1)' into v_exists using p_id;
  when 'what_we_do' then execute 'select exists(select 1 from public.what_we_do where id=$1)' into v_exists using p_id;
  when 'product' then execute 'select exists(select 1 from public.related_products where id=$1)' into v_exists using p_id;
  when 'related_products' then execute 'select exists(select 1 from public.related_products where id=$1)' into v_exists using p_id;
  when 'our_products' then execute 'select exists(select 1 from public.our_products where id=$1)' into v_exists using p_id;
  when 'our_services' then execute 'select exists(select 1 from public.our_services where id=$1)' into v_exists using p_id;
  when 'workshop' then execute 'select exists(select 1 from public.workshops where id=$1)' into v_exists using p_id;
  when 'technician' then execute 'select exists(select 1 from public.technicians where id=$1)' into v_exists using p_id;
  when 'media' then execute 'select exists(select 1 from public.media where id=$1)' into v_exists using p_id;
  when 'contact' then execute 'select exists(select 1 from public.contacts where id=$1)' into v_exists using p_id;
  else return false;
 end case;
 return coalesce(v_exists,false);
end
$function$;

create or replace function private.canonicalize_relation()
returns trigger language plpgsql security definer set search_path to ''
as $function$
declare t text; i uuid;
begin
 if new.source_type=new.target_type then
  if new.source_type not in ('media','product') then
   raise exception 'Relations within the same content type are only allowed for Product or Gallery media.';
  end if;
  if new.source_id=new.target_id then
   raise exception 'A content record cannot be related to itself.';
  end if;
  if new.source_type='media' and new.source_id>new.target_id then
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
end
$function$;

create or replace function private.validate_relation_display_config()
returns trigger language plpgsql security definer set search_path to ''
as $function$
declare v_allowed boolean:=false;
begin
 if not private.validate_entity_reference(new.source_type,new.source_id) then
  raise exception 'Relation display configuration source does not exist.';
 end if;
 if new.source_type=new.target_type then
  v_allowed:=new.source_type=any(array['product','media']::text[]);
 else
  case new.source_type
   when 'what_we_do' then v_allowed:=new.target_type=any(array['related_products','workshop','technician','media']::text[]);
   when 'related_products' then v_allowed:=new.target_type=any(array['what_we_do','workshop','technician','media']::text[]);
   when 'our_services' then v_allowed:=new.target_type=any(array['workshop','technician','media']::text[]);
   when 'our_products' then v_allowed:=new.target_type=any(array['workshop','technician','media','related_products']::text[]);
   when 'service' then v_allowed:=new.target_type=any(array['product','workshop','technician','media']::text[]);
   when 'product' then v_allowed:=new.target_type=any(array['service','product','workshop','technician','media']::text[]);
   when 'workshop' then v_allowed:=new.target_type=any(array['product','related_products','our_services','technician','contact','media']::text[]);
   when 'technician' then v_allowed:=new.target_type=any(array['service','product','what_we_do','related_products','workshop','media']::text[]);
   when 'media' then v_allowed:=new.target_type=any(array['service','product','what_we_do','related_products','our_products','workshop','technician']::text[]);
  end case;
 end if;
 if not v_allowed then raise exception 'This cross-module relation is not allowed.'; end if;
 return new;
end
$function$;