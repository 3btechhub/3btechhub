update storage.buckets set public=false,
  allowed_mime_types=array['image/jpeg','image/png','image/webp','image/gif','image/svg+xml','video/mp4','video/webm']
where id='media';
update storage.buckets set public=false where id='icons';
drop policy if exists media_public_read on public.media;
drop policy if exists media_authenticated_read on public.media;
create policy media_public_read on public.media for select to anon
using (visibility='public' and (content_id is null or exists(select 1 from public.content c where c.id=content_id and c.visibility='public')));
create policy media_authenticated_read on public.media for select to authenticated
using ((visibility='public' and (content_id is null or exists(select 1 from public.content c where c.id=content_id and c.visibility='public'))) or created_by=(select auth.uid()) or private.has_permission('media.manage'));
drop policy if exists "Public can read public media files" on storage.objects;
create policy "Public can read visible media files" on storage.objects for select to anon
using (bucket_id in ('media','icons') and exists (
 select 1 from public.media m left join public.content c on c.id=m.content_id
 where m.file_path=storage.objects.name and m.visibility='public' and (m.content_id is null or c.visibility='public')
));
create policy "Authenticated users read allowed media files" on storage.objects for select to authenticated
using (bucket_id in ('media','icons') and exists (
 select 1 from public.media m left join public.content c on c.id=m.content_id
 where m.file_path=storage.objects.name and (
  (m.visibility='public' and (m.content_id is null or c.visibility='public'))
  or m.created_by=(select auth.uid()) or private.has_permission('media.manage')
 )
));
