alter table public.workshops
  add column if not exists map_url text;

alter table public.technicians
  add column if not exists phone_number text,
  add column if not exists whatsapp text,
  add column if not exists email text;

comment on column public.workshops.map_url is 'Map link for the Workshop profile.';
comment on column public.technicians.phone_number is 'Public phone number for direct calls.';
comment on column public.technicians.whatsapp is 'WhatsApp number for direct contact.';
comment on column public.technicians.email is 'Public email address for direct contact.';

create or replace function private.align_entity_skeleton_template()
returns trigger
language plpgsql
set search_path = ''
as $function$
begin
  if new.route = '/dashboard/content/workshop' then
    new.template := jsonb_build_object(
      'layout','editor-list',
      'blocks',jsonb_build_array(
        jsonb_build_object('type','heading'),
        jsonb_build_object('type','field'),
        jsonb_build_object('type','field'),
        jsonb_build_object('type','field'),
        jsonb_build_object('type','field'),
        jsonb_build_object('type','field'),
        jsonb_build_object('type','visibility'),
        jsonb_build_object('type','action'),
        jsonb_build_object('type','list')
      )
    );
  elsif new.route = '/dashboard/content/technician' then
    new.template := jsonb_build_object(
      'layout','editor-list',
      'blocks',jsonb_build_array(
        jsonb_build_object('type','heading'),
        jsonb_build_object('type','field'),
        jsonb_build_object('type','field'),
        jsonb_build_object('type','field'),
        jsonb_build_object('type','field'),
        jsonb_build_object('type','field'),
        jsonb_build_object('type','field'),
        jsonb_build_object('type','field'),
        jsonb_build_object('type','visibility'),
        jsonb_build_object('type','action'),
        jsonb_build_object('type','list')
      )
    );
  end if;
  return new;
end
$function$;

drop trigger if exists align_entity_skeleton_template_before_write on private.skeleton_template_cache;
create trigger align_entity_skeleton_template_before_write
before insert or update of route, template on private.skeleton_template_cache
for each row execute function private.align_entity_skeleton_template();

update private.skeleton_template_cache
set template = template
where route in ('/dashboard/content/workshop','/dashboard/content/technician');
