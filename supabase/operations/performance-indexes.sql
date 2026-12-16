-- Performance indexes for Registry-defined foreign-key relationships.
-- Safe to re-run; no application data is changed.
CREATE INDEX IF NOT EXISTS gallery_media_created_by_idx
  ON public.gallery_media (created_by);

CREATE INDEX IF NOT EXISTS notification_created_by_idx
  ON public.notification (created_by);
