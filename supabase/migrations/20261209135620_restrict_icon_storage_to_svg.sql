update storage.buckets
set allowed_mime_types = array['image/svg+xml']::text[]
where id = 'icons';
