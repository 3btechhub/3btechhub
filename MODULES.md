# 3B TECH HUB — Website & Dashboard Modules

## Public Website

- Services — `/services`
- Products — `/products`
- Workshop — `/workshop`
- Technicians — `/technicians`
- Contacts — `/contacts`
- Gallery — `/gallery`

Home Overview presents these six sections. Content is filtered by the active Role and Region. The public Gallery displays visible Image and Video media only. Raw Contact values are not rendered as public text; available Call and Map actions remain interactive.

## Dashboard Modules

### General

- Overview — `/dashboard/general/overview`
- Customizations — `/dashboard/general/customization`
- Preferences — `/dashboard/general/preference`
- Settings — `/dashboard/general/settings`
- Audits — `/dashboard/general/audits`

### Content

- Services — `/dashboard/content/service`
- Products — `/dashboard/content/product`
- Workshop — `/dashboard/content/workshop`
- Technicians — `/dashboard/content/technician`
- Contacts — `/dashboard/content/contact`
- Photos — `/dashboard/content/photos`
- Videos — `/dashboard/content/videos`
- Icons — `/dashboard/content/icons`
- Relations — `/dashboard/content/relation`

### Administration

- Users — `/dashboard/administration/user`
- Roles — `/dashboard/administration/role`
- Permissions — `/dashboard/administration/permission`

Dashboard routes require authentication, Owner/Admin role access and the relevant central permission. Photos, Videos and Icons are separate routes/views over the existing shared Media manager and `content.media` permission. Dashboard Overview reports separate record counts for Photos, Videos and Icons.

## Other Features

- Account — `/account`
- Login — `/account/login`
- Profile — `/account/profile`
- Region — region selector in Navigation
- Language — language selector in Navigation (English, Bangla, Arabic)
- Theme — Light/Dark theme selector in Navigation
- Authentication — Supabase Auth and Authentication Guard
- Visibility Management — central Role and Region visibility rules for pages/content/actions

## Media Type Mapping

The existing `media` table and private Storage bucket remain the single source of media assets.

| Dashboard module | `media.file_type` | Allowed formats | Maximum size |
| --- | --- | --- | --- |
| Photos | Image | JPG, JPEG, PNG, WebP | 5 MB |
| Videos | Video | MP4, WebM | 25 MB |
| Icons | Icon | SVG, PNG, WebP | 1 MB |
| All Media view only | Document | PDF | 10 MB |

- The public Gallery includes visible Image and Video records; it excludes Icons and Documents.
- Browser and server both validate file extension/type and file signature.
- SVG files are sanitized server-side.
- Media visibility continues to use the existing Role and Region mappings.
- Signed URLs are generated for visible records; raw storage paths are not used as public links.
- Deletion remains blocked while a Media record is referenced by Relations or content Icon assignments.
- Existing Image, Icon and Document records are preserved.

## Shared Implementation

- Routing: `src/root/index.jsx`
- Navigation: `src/components/navigation/index.jsx`
- Public Home: `src/pages/home/overview.jsx`
- Public Gallery: `src/pages/home/gallery.jsx`
- Shared Media Uploader: `src/components/media-uploader/`
- Dashboard Media manager: `src/pages/dashboard/content/media.jsx`
- Media access/data helpers: `src/services/records.js`, `src/services/storage.js`
- Media server validation: `supabase/functions/media-manager/index.ts`
- Video schema/storage migration: `supabase/migrations/20261128221708_add_video_media_support.sql`
- Distinct SVG assets are registered in `src/elements/icon/index.jsx` and checked by `npm run validate:icons`.

## Deployment and Verification

- GitHub Pages workflow: `.github/workflows/deploy.yml`
- Latest observed build and deployment: successful.
- Supabase project: 3B TECH HUB (`sburxeuxkrilbfppxylm`).
- Video media migration: applied; the database constraint now allows Image, Video, Icon and Document.
- Private media bucket: 25 MB limit; image, SVG, video and PDF MIME types are allowed.
- `media-manager` Edge Function: active, version 6, JWT verification enabled.
- Security advisor currently reports Leaked Password Protection Disabled; this is an existing Auth setting and has not been changed by this module update.
