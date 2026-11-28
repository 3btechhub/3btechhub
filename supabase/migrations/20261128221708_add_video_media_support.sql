-- Add video assets without changing existing media records or access policies.
alter table public.media drop constraint if exists media_file_type_check;
alter table public.media
  add constraint media_file_type_check
  check (file_type in ('Image', 'Video', 'Icon', 'Document'));

update storage.buckets
set file_size_limit = 26214400,
    allowed_mime_types = array[
      'image/jpeg',
      'image/png',
      'image/webp',
      'image/svg+xml',
      'video/mp4',
      'video/webm',
      'application/pdf'
    ]
where id = 'media';
