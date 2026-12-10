
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('branding','branding',false,5242880,array['image/svg+xml','image/png','image/jpeg','image/webp'])
on conflict(id) do update set public=false,file_size_limit=excluded.file_size_limit,allowed_mime_types=excluded.allowed_mime_types;
create policy branding_read on storage.objects for select to anon,authenticated
using(bucket_id='branding' and exists(select 1 from public.website_info w where w.logo_path=name));
create policy branding_insert on storage.objects for insert to authenticated
with check(bucket_id='branding' and private.has_permission('website_info.update'));
create policy branding_update on storage.objects for update to authenticated
using(bucket_id='branding' and private.has_permission('website_info.update'))
with check(bucket_id='branding' and private.has_permission('website_info.update'));
create policy branding_delete on storage.objects for delete to authenticated
using(bucket_id='branding' and private.has_permission('website_info.update'));
