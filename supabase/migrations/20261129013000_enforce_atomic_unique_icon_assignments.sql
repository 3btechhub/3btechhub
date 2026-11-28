create table private.content_icon_assignments (
  media_id uuid primary key references public.media(id) on delete cascade,
  entity_type text not null check (entity_type in ('services','products','workshops','technicians','contacts')),
  entity_id uuid not null,
  unique(entity_type,entity_id)
);
alter table private.content_icon_assignments enable row level security;
revoke all on private.content_icon_assignments from public,anon,authenticated;

create or replace function private.enforce_content_icon()
returns trigger language plpgsql security definer set search_path=''
as $function$
begin
  if new.icon_media_id is null then
    raise exception 'A unique Icon must be selected for every content record.';
  end if;
  if not exists (select 1 from public.media m where m.id=new.icon_media_id and m.file_type='Icon') then
    raise exception 'The selected media asset is not an Icon.';
  end if;
  if tg_op='UPDATE' and old.icon_media_id is distinct from new.icon_media_id then
    delete from private.content_icon_assignments where media_id=old.icon_media_id and entity_type=tg_table_name and entity_id=old.id;
  end if;
  insert into private.content_icon_assignments(media_id,entity_type,entity_id)
  values(new.icon_media_id,tg_table_name,new.id)
  on conflict(media_id) do nothing;
  if not exists (select 1 from private.content_icon_assignments a where a.media_id=new.icon_media_id and a.entity_type=tg_table_name and a.entity_id=new.id) then
    raise exception 'This Icon is already assigned to another content record. Choose a different Icon.';
  end if;
  return new;
end;
$function$;

create or replace function private.release_content_icon()
returns trigger language plpgsql security definer set search_path=''
as $function$
begin
  delete from private.content_icon_assignments where media_id=old.icon_media_id and entity_type=tg_table_name and entity_id=old.id;
  return old;
end;
$function$;

drop trigger if exists services_release_unique_icon on public.services;
create trigger services_release_unique_icon after delete on public.services for each row execute function private.release_content_icon();
drop trigger if exists products_release_unique_icon on public.products;
create trigger products_release_unique_icon after delete on public.products for each row execute function private.release_content_icon();
drop trigger if exists workshops_release_unique_icon on public.workshops;
create trigger workshops_release_unique_icon after delete on public.workshops for each row execute function private.release_content_icon();
drop trigger if exists technicians_release_unique_icon on public.technicians;
create trigger technicians_release_unique_icon after delete on public.technicians for each row execute function private.release_content_icon();
drop trigger if exists contacts_release_unique_icon on public.contacts;
create trigger contacts_release_unique_icon after delete on public.contacts for each row execute function private.release_content_icon();

create or replace function private.prevent_retyping_assigned_icon()
returns trigger language plpgsql security definer set search_path=''
as $function$
begin
  if old.file_type='Icon' and new.file_type<>'Icon' and exists (select 1 from private.content_icon_assignments a where a.media_id=old.id) then
    raise exception 'An Icon assigned to a content record cannot be changed to another Media type.';
  end if;
  return new;
end;
$function$;

drop trigger if exists media_protect_assigned_icon_type on public.media;
create trigger media_protect_assigned_icon_type before update of file_type on public.media for each row execute function private.prevent_retyping_assigned_icon();
