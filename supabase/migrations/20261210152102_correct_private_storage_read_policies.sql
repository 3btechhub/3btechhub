
drop policy if exists "Authorized users delete media" on storage.objects;
drop policy if exists "Authorized users update media" on storage.objects;
drop policy if exists "Authorized users upload media" on storage.objects;

drop policy if exists branding_read on storage.objects;
create policy branding_read on storage.objects for select to anon,authenticated
using (
  bucket_id='branding'
  and exists(select 1 from public.website_info w where w.logo_path=storage.objects.name)
);

drop policy if exists icon_storage_read on storage.objects;
create policy icon_storage_read on storage.objects for select to anon,authenticated
using (
  bucket_id='icons'
  and exists(select 1 from public.icon i where i.file_path=storage.objects.name)
);

drop policy if exists photo_storage_read on storage.objects;
create policy photo_storage_read on storage.objects for select to anon,authenticated
using (
  bucket_id='photos'
  and exists(
    select 1 from public.photo p
    where p.file_path=storage.objects.name
      and (private.can_view_content(p.content_id) or private.has_permission('photo.read'))
  )
);

drop policy if exists video_storage_read on storage.objects;
create policy video_storage_read on storage.objects for select to anon,authenticated
using (
  bucket_id='videos'
  and exists(
    select 1 from public.video v
    where v.file_path=storage.objects.name
      and (private.can_view_content(v.content_id) or private.has_permission('video.read'))
  )
);
