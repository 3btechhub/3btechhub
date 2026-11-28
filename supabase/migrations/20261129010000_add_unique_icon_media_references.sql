alter table public.services add column icon_media_id uuid;
alter table public.products add column icon_media_id uuid;
alter table public.workshops add column icon_media_id uuid;
alter table public.technicians add column icon_media_id uuid;
alter table public.contacts add column icon_media_id uuid;

alter table public.services add constraint services_icon_media_id_fkey foreign key(icon_media_id) references public.media(id) on delete restrict;
alter table public.products add constraint products_icon_media_id_fkey foreign key(icon_media_id) references public.media(id) on delete restrict;
alter table public.workshops add constraint workshops_icon_media_id_fkey foreign key(icon_media_id) references public.media(id) on delete restrict;
alter table public.technicians add constraint technicians_icon_media_id_fkey foreign key(icon_media_id) references public.media(id) on delete restrict;
alter table public.contacts add constraint contacts_icon_media_id_fkey foreign key(icon_media_id) references public.media(id) on delete restrict;

create index services_icon_media_id_idx on public.services(icon_media_id) where icon_media_id is not null;
create index products_icon_media_id_idx on public.products(icon_media_id) where icon_media_id is not null;
create index workshops_icon_media_id_idx on public.workshops(icon_media_id) where icon_media_id is not null;
create index technicians_icon_media_id_idx on public.technicians(icon_media_id) where icon_media_id is not null;
create index contacts_icon_media_id_idx on public.contacts(icon_media_id) where icon_media_id is not null;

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
  if exists (
    select 1 from (
      select 'services'::text source_table,id,icon_media_id from public.services
      union all select 'products',id,icon_media_id from public.products
      union all select 'workshops',id,icon_media_id from public.workshops
      union all select 'technicians',id,icon_media_id from public.technicians
      union all select 'contacts',id,icon_media_id from public.contacts
    ) assigned
    where assigned.icon_media_id=new.icon_media_id
      and not (assigned.source_table=tg_table_name and assigned.id=new.id)
  ) then
    raise exception 'This Icon is already assigned to another content record. Choose a different Icon.';
  end if;
  return new;
end;
$function$;

drop trigger if exists services_require_unique_icon on public.services;
create trigger services_require_unique_icon before insert or update on public.services for each row execute function private.enforce_content_icon();
drop trigger if exists products_require_unique_icon on public.products;
create trigger products_require_unique_icon before insert or update on public.products for each row execute function private.enforce_content_icon();
drop trigger if exists workshops_require_unique_icon on public.workshops;
create trigger workshops_require_unique_icon before insert or update on public.workshops for each row execute function private.enforce_content_icon();
drop trigger if exists technicians_require_unique_icon on public.technicians;
create trigger technicians_require_unique_icon before insert or update on public.technicians for each row execute function private.enforce_content_icon();
drop trigger if exists contacts_require_unique_icon on public.contacts;
create trigger contacts_require_unique_icon before insert or update on public.contacts for each row execute function private.enforce_content_icon();

comment on column public.services.icon_media_id is 'Required unique reference to a Media record with file_type Icon.';
comment on column public.products.icon_media_id is 'Required unique reference to a Media record with file_type Icon.';
comment on column public.workshops.icon_media_id is 'Required unique reference to a Media record with file_type Icon.';
comment on column public.technicians.icon_media_id is 'Required unique reference to a Media record with file_type Icon.';
comment on column public.contacts.icon_media_id is 'Required unique reference to a Media record with file_type Icon.';
