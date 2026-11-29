# 3B TECH HUB — Page Structure

## Main Pages & Subpages — 20 pages

### Home — 3 pages
- Overview — `/home/overview`
- List — `/home/list`
- Detail — `/home/detail`

### Account — 2 pages
- Login — `/account/login`
- Profile — `/account/profile`

### Dashboard / General — 5 pages
- Overview — `/dashboard/general/overview`
- Customization — `/dashboard/general/customization`
- Preference — `/dashboard/general/preference`
- Settings — `/dashboard/general/settings`
- Audits — `/dashboard/general/audits`

### Dashboard / Content — 7 pages
- Contact — `/dashboard/content/contact`
- Photo — `/dashboard/content/photos`
- Video — `/dashboard/content/videos`
- Icon — `/dashboard/content/icons`
- Relation — `/dashboard/content/relation`
- Technician — `/dashboard/content/technician`
- Workshop — `/dashboard/content/workshop`

### Dashboard / Administration — 3 pages
- Permission — `/dashboard/administration/permission`
- Role — `/dashboard/administration/role`
- User — `/dashboard/administration/user`

Total: 20 pages (Home 3 + Account 2 + Dashboard 15).

## Home Overview Sections

Home Overview may display visible content sections such as What We Do, Related Products, Our Services, Our Products, Workshops, Technicians, Contacts and Gallery when matching public records exist. These are content sections, not additional page routes. Section titles are left-aligned. A contextual View All action appears only when records exceed the preview limit and opens the shared Home List page. Record selection opens the shared Home Detail page. Gallery uses the shared List and Detail pages; it does not have a separate route. Public contact values are never printed as text; only relevant contact actions are exposed. Empty sections remain hidden.

## Content Model

- What We Do stores action categories such as Buy & Sell, Setup & Installation, and Repair & Maintenance.
- Related Products stores product families such as Phone, Television, and Satellite Dish.
- Our Services stores actual service offerings.
- Our Products stores sellable items and replacement parts.
- Workshops, Technicians, Contacts and Media remain separate content entities.
- Relations is the central entity-to-entity relationship manager.
- Each Our Service can relate to What We Do and one or more Related Products.
- An Our Product may relate to its matching Related Product family.
- Shared Home List and Detail interfaces display visible records and related records without explanatory headings.
- Empty public sections are hidden. Item cards do not repeat the section name.
- Content records and database entities remain separate from the count of Dashboard pages; this page list does not delete existing data or schema.

## Dashboard Access & Navigation

Dashboard routes require authentication, Owner/Admin role access and the relevant central permission. Only the 15 Dashboard pages listed above are registered as Dashboard routes and navigation entries. Photo, Video and Icon are separate routes over the shared Media table and shared Media Uploader. Icon and image fields use the shared Media Uploader. Each content record has a unique Icon reference.

## Media

- Photo — Image
- Video — Video
- Icon — Icon
- Documents remain a supported Media file type in the existing data model, but are not an additional Dashboard page.
- The existing Media table and private Storage bucket remain the shared source. Signed URLs are used for visible assets; raw storage paths are not public links. Public Gallery includes visible Images and Videos only.

## Shared Implementation

- Routing: `src/root/index.jsx`
- Navigation: `src/components/navigation/index.jsx`
- Public Home: `src/pages/home/overview.jsx`
- Shared Home List: `src/pages/home/list.jsx` and `src/components/content/ContentList.jsx`
- Shared Home Detail: `src/pages/home/detail.jsx` and `src/components/content/ContentDetail.jsx`
- Content data and relation logic: `src/services/records.js`
- Shared Media Uploader: `src/components/media-uploader/`
- Supabase migrations and schema: `supabase/migrations/` (preserved)


## Home Overview — Mobile-First Visual Standard

- Mobile View is the first design and validation target. Tablet and Desktop layouts adapt from the mobile layout; desktop-first styling is not permitted for Home Overview.
- The Intro remains a concise Premium Brand Hero. Its colors, surfaces, borders and text must come from the active Theme tokens; no fixed theme name, hard-coded light/dark palette or forced dark appearance is allowed.
- Every Home section has its own card treatment while retaining the shared Standard CSS Standard Gap, typography scale, border-radius system, focus behavior and active Theme tokens.
- What We Do — compact Icon Category Grid; three columns on typical mobile widths, reducing to two on very narrow screens.
- Related Products — Product Family Tiles; two columns on mobile where space allows.
- Our Services — Service Feature Cards; one column on mobile and a wider responsive grid on larger screens.
- Our Products — E-commerce Product Cards; two columns on mobile where space allows.
- Workshops — Business Profile Cards; one column on mobile.
- Technicians — Professional Profile Cards; one column on mobile.
- Contacts — Interactive Contact Panels; contact values remain private and only permitted Call, WhatsApp and Map actions are shown.
- Gallery — Media Showcase Grid; two columns on mobile, preserving media aspect ratio.
- Card height is content-driven; do not force uniform heights that clip or truncate content. Grid columns and card widths adapt to available viewport width.
- Home section headings remain left-aligned. View All stays at the right of the same heading row and appears only when the visible record count exceeds the preview limit.
- Empty sections remain hidden. Existing data, entity relationships, Role/Region visibility, shared List/Detail routes and media handling remain unchanged.
- Touch targets must be comfortably usable on mobile; interactive cards and actions must retain keyboard focus visibility and accessible names.
- Validate at narrow mobile widths (including 320px), common phone widths, tablet and desktop; prevent horizontal page overflow and clipped content.
