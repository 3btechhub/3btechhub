# 3B TECH HUB — Page Structure

## Main Pages & Subpages — 24 pages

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

### Dashboard / Content — 11 pages
- What We Do — `/dashboard/content/what-we-do`
- Related Products — `/dashboard/content/related-products`
- Our Services — `/dashboard/content/our-services`
- Our Products — `/dashboard/content/our-products`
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

Total: 24 pages (Home 3 + Account 2 + Dashboard 19).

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

Dashboard routes require authentication, Owner/Admin role access and the relevant central permission. Only the 19 Dashboard pages listed above are registered as Dashboard routes; navigation visibility follows the active access and permission rules. Photo, Video and Icon are separate routes over the shared Media table and shared Media Uploader. Icon and image fields use the shared Media Uploader. Each content record has a unique Icon reference.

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



## Home Overview — Canonical Design Standards (Mandatory)

These standards govern the nine Home Overview visual components. They are the source of truth for design, implementation and later revisions. If a required standard is absent, define it in `src/themes/standard-style.css` and this specification before using it. Do not create one-off values where a shared standard exists.

### Shared Standards — All Nine Designs

- Mobile-first: design and validate at 320px and common phone widths first; adapt to tablet and desktop afterward. No horizontal page overflow, clipped text or inaccessible controls.
- Active Theme: every background, foreground, border, surface, focus and state color must use active Theme tokens. No hard-coded light/dark palette and no component may depend on a Theme name.
- Spacing: use `--standard-gap` and the standard spacing scale; do not introduce arbitrary per-component gaps without documenting a reusable need.
- Typography: use the shared typography scale. Keep headings, labels, captions and body text consistent; avoid section-specific arbitrary font sizes.
- Shape and elevation: use `--radius-card`, `--radius-control` and shared shadow tokens. Section personality comes from composition and content hierarchy, not unrelated visual systems.
- Sizing: cards are content-height by default. Do not force equal heights, clip content or truncate important names and actions.
- Touch and accessibility: interactive targets are at least `--standard-touch-target` (44px); visible keyboard focus, accessible names, semantic elements and reduced-motion support are required.
- Responsive grids: use minmax-based flexible columns. Grid density may differ by section but must fit the available width.
- Media: preserve intrinsic content and use the standard media ratio unless the section's documented purpose requires a different ratio.
- Content integrity: show only available, authorized data. Do not invent price, stock, rating, location, availability, skills or other fields. Respect Role/Region visibility and existing relations.
- Empty states: hide a section entirely when it has no eligible visible records. Do not render empty cards, empty headings or empty View All actions.
- Navigation: section headings link to the corresponding shared List page; record cards open the shared Detail page; View All appears only above the existing preview limit.
- Consistency: all nine designs must share the same standard spacing, typography, active Theme, accessibility and interaction rules. Unique layout is allowed; unique ungoverned design tokens are not.

### Design-Specific Standards

- Intro — Premium Brand Hero
  - Center the brand identity with a clear hierarchy: prominent `3B`, separate `TECH HUB`, short divider and the approved tagline.
  - Keep only Brand Name and Tagline; no extra descriptive paragraph or oversized CTA.
  - Use active Theme surface/text/border tokens; responsive type sizes and padding; maintain balanced whitespace and legibility at 320px.

- What We Do — Icon Category Grid
  - Use a compact, equal-column category grid with a clear icon-over/alongside-label hierarchy.
  - Icon size and tile padding must use shared component sizing; labels must wrap safely without clipping.
  - Mobile: 3 columns at normal phone widths, 2 columns when the available width is too narrow.

- Related Products — Product Family Tiles
  - Make product family identity the primary content; use a family icon/image only when an authorized asset exists.
  - Use a compact two-column mobile tile grid where width permits; keep family names readable and avoid displaying inventory-specific claims.

- Our Services — Service Feature Cards
  - Make the service name the primary heading; show only approved concise supporting metadata such as category or related product family when available.
  - Use a clear feature-card hierarchy and a restrained theme-token accent; no invented descriptions.
  - Mobile: one card per row; wider layouts may expand responsively.

- Our Products — E-commerce Product Cards
  - Prioritize product image, product name and only those commerce attributes actually stored and authorized (e.g. price, condition, stock).
  - Keep image proportions consistent, text readable and actions discoverable; do not fabricate unavailable commerce data.
  - Mobile: two columns only when each card remains readable; otherwise collapse to one.

- Workshops — Business Profile Cards
  - Present business/workshop identity first, then authorized location and available image/logo.
  - Keep location secondary, allow long names and addresses to wrap; do not show unavailable details.
  - Mobile: one card per row.

- Technicians — Professional Profile Cards
  - Present technician identity first, then profile image/avatar and authorized skills as secondary information.
  - Do not infer qualifications or add unrecorded skills; long skill lists must wrap safely.
  - Mobile: one card per row.

- Contacts — Interactive Contact Panel
  - Group contact actions by the relevant workshop/business identity.
  - Never print raw phone number, WhatsApp number or map URL as public text; use them only as action destinations.
  - Use clearly labeled Call, WhatsApp and Open map actions, with minimum 44px touch targets and safe wrapping.
  - Do not add a duplicate View Details action; preserve the approved contact-record interaction.

- Gallery — Media Showcase Grid
  - Display only eligible visible Photo and Video records; exclude Icon and Document assets.
  - Use the shared media ratio (4:3 by default), object-fit cover for thumbnails, lazy image loading and a clear media title.
  - Videos remain identifiable and open through the shared Detail interaction; no separate Gallery route.
  - Mobile: two columns where thumbnails remain usable; collapse when viewport width requires it.

### Standard Tokens

The canonical base values live in `src/themes/standard-style.css`: spacing scale, Standard Gap, typography scale, card/control radii, shadows, transitions, card padding, touch target, media ratio, content width and focus width. Components must consume these tokens rather than duplicate literal values.

### Validation Gate

- Check 320px, 360px, 390px, tablet and desktop widths.
- Check light and dark active Themes without hard-coded theme assumptions.
- Check long names, missing optional media, missing metadata, no records, 1–4 records and more-than-preview records.
- Check keyboard navigation, focus visibility, touch target size, reduced motion, Call/WhatsApp/Map destinations and shared List/Detail navigation.
- A design is not considered complete until its section-specific standard and all shared standards pass.


## Home Visual Assets — Editable Defaults

- Home Overview card icons use the record's selected Media Icon whenever one is assigned. This remains the source of truth and can be replaced from the existing Dashboard Media Uploader / record editor.
- If a record has no assigned icon yet, the UI displays a section-appropriate built-in SVG icon as a visual fallback; it does not create a database record, alter visibility, or replace uploaded media.
- What We Do uses a larger centered icon-over-label treatment. Related Products and Our Products use compact family/product icons. Services, Workshops, Technicians and Contacts use restrained identity icons.
- Gallery continues to use the actual visible uploaded Photo/Video media. No stock image is substituted for a real Workshop, Technician, Product or Gallery record.
- All icon assets inherit active Theme color through the shared icon mask system. The default is replaceable at any time by selecting/uploading a Media Icon; no data or media record is locked.
- External stock photos are not silently assigned to real business records. Product, Workshop and Technician photos must be supplied or selected by an authorized editor through Media Uploader.


## Home List — Type-Specific Presentation Standards

- The shared Home List route remains the only public List page. It uses one data-loading and navigation layer, with a presentation selected by the requested content type; no new routes or modules are added.
- All List records must come from the existing visibility-aware fetch and remain subject to the active Region and Role visibility rules.
- Every record card opens the existing shared Detail route. The List page retains the Home back link.
- Search, Filter and Sort are available on public content lists and Gallery by default. Each feature has a separate global Enable/Disable control in Dashboard → Settings → Website Features. Disabling a feature hides its UI and stops its behaviour across public content pages. All three are enabled by default.
- What We Do uses a compact icon-first category grid (three columns on normal phones, two when narrow).
- Related Products uses compact product-family tiles (two columns on phones).
- Our Services uses feature cards with service name first and description only when stored.
- Our Products uses product cards with the available unique Media Icon and stored description. Do not fabricate product photographs, prices, condition, stock or other commerce fields that are not present in the current public record payload.
- Workshops use business-profile cards with name, authorized location and stored description when available.
- Technicians use professional-profile cards with name, authorized skills and stored description when available.
- Contacts are grouped by business/contact display name. Each group exposes only available Call, WhatsApp and Open map actions; the group name opens the existing Contact Detail page. Raw contact values are action destinations only.
- Gallery displays visible Image and Video media with signed media URLs, 4:3 thumbnails and media names. Icon and Document records are excluded.
- Empty results and no-match results are distinct. Enabled controls inherit active Theme tokens, Standard Gap, typography, focus styles and touch-target standards.


## Home Detail — Type-Specific Presentation Standards

- The shared `/home/detail` route remains the only public Detail page. Presentation is selected from the existing record entity type; no additional routes, modules, tables or fields are created.
- What We Do: category identity, description, and related Services/Product Families.
- Related Products: product-family identity, description, and related Products/Services.
- Our Services: service identity, description, related What We Do categories and Product Families.
- Our Products: product identity, description, related Product Family/Services, and linked uploaded media when available. Price, condition, stock and purchase actions appear only if already present in authorized data.
- Workshops: business identity, description, location, Map link and Open map action, related Technicians/Services, and linked uploaded photos/videos when available.
- Technicians: professional identity, description, skills, Phone Number (Call), Whatsapp (WhatsApp), Email (Email action), related Workshop/Services, and linked uploaded photos/videos when available. No qualifications are inferred.
- Contacts: available Call, WhatsApp and Map actions are shown without printing raw contact values.
- Gallery: a large image viewer or playable video, media title/description and media type; related records appear only when existing relations are available.
- All types use the existing visibility-aware record-context RPC, active Region, Role visibility, Theme tokens, Standard Gap, shared typography and minimum touch-target rules.
- Optional fields and relation sections are omitted when absent. No stock images, commerce facts, availability or other missing data are fabricated.
- Linked Media uses signed Storage URLs. Raw private Storage paths are never exposed.


## Navigation & Relation Map — Tap Outcomes

### Shared Home navigation
- Home Overview section title → the matching shared Home List, filtered to that section's entity type.
- View All → the same matching Home List. It appears only when the section has more than the preview limit.
- Any record tile/card → its exact shared Home Detail using the record's own entity type and ID.
- Enabled Home List search/sort/filter controls change only the visible list; each can be globally disabled from Dashboard Settings.
- Detail Back to directory → return to Home List. Home link → Home Overview.
- Every related record tile → the exact Detail page for that related record, never a generic or mismatched record.

### Detail-page related content
- What We Do Detail → related Product Families, Services and linked Gallery media.
- Related Products Detail → related What We Do categories, Services, Products, Workshops and linked Gallery media.
- Our Services Detail → related What We Do categories, Product Families, Products, Workshops, Technicians and linked Gallery media.
- Our Products Detail → related Product Families, Services, Workshops and linked Gallery media.
- Workshop Detail → related Product Families, Services, Products, Technicians, contact actions and linked Gallery media.
- Technician Detail → related Services, Workshop and linked Gallery media.
- Contact Detail → its Call / WhatsApp / Open map actions and its related Workshop.
- Gallery Detail → full Image or Video viewer/player and any related linked content.
- Contact actions are direct actions: Call opens the phone dialer, WhatsApp opens the WhatsApp destination, and Open map opens the map destination. Raw contact values are not printed.
- Media cards open Media Detail. Image opens the large image view; Video opens the video player. Icon and Document assets are not offered as public Gallery relations.

### Allowed Relation Editor pairs
Relations are undirected links; both linked records can discover each other from Detail. The Relation Editor only offers these meaningful pairs:
- What We Do ↔ Related Products, Our Services, Media (Image/Video).
- Related Products ↔ What We Do, Our Services, Our Products, Workshops, Media (Image/Video).
- Our Services ↔ What We Do, Related Products, Our Products, Workshops, Technicians, Media (Image/Video).
- Our Products ↔ Related Products, Our Services, Workshops, Media (Image/Video).
- Workshops ↔ Related Products, Our Services, Our Products, Technicians, Contacts, Media (Image/Video).
- Technicians ↔ Our Services, Workshops, Media (Image/Video).
- Contacts ↔ Workshops only.
- Media (Image/Video) ↔ What We Do, Related Products, Our Services, Our Products, Workshops, Technicians.

- The Relation Editor validates each selected target against the allowed pair map. Media targets are limited to Image and Video; Icons remain assigned through the existing Icon Media field, not Relations.
- Relations are stored in the database's required lexical entity-type order while preserving the correct record IDs. This prevents the database pair-order constraint from rejecting otherwise valid selections.
- Existing Relations are preserved. The 17 explicit Product Family ↔ Our Product links were also created from the existing seed catalogue:
  - Phone ↔ Phone Display, Phone Battery, Phone Charger, Phone Cover, Display Protector, Earphone.
  - Television ↔ TV Wall Mount, TV Stand, TV Remote, TV LED, Remote Battery.
  - Satellite Dish ↔ Satellite Receiver, Receiver Charger, Satellite LNB, Receiver Remote, Coaxial Cable, HDMI Cable.
- Existing Workshop ↔ Technician, Workshop ↔ Contact, Workshop ↔ Related Product and Workshop ↔ Our Product links remain intact.
- No speculative What We Do ↔ Product Family or Service links were created. Those should be connected only after the intended category/service mapping is confirmed and the corresponding Service records exist.


## Universal Relation Manager — Implemented Behaviour

- Relation Manager uses one shared Source Area for every supported Content Module.
- Source Type options: What We Do, Related Products, Our Services, Our Products, Workshops, Technicians, Contacts and Gallery.
- Source Name lists records from the selected Source Type.
- Target Area is generated from the allowed cross-module relation map only. The source module itself is never offered as a target.
- Each Target Module displays its existing records as a checklist. Existing relations are preselected; selecting creates a link and clearing removes it.
- Relations remain bidirectional and are stored in the existing canonical `relations` table. Existing relation rows are preserved.
- Each Source Item can configure each allowed Target Module with Details Page Display Fields, Display Order and Visibility.
- Target display configuration is stored separately in `relation_display_configs`; it does not replace or delete relation rows. Default visible field settings are seeded for existing content records; new records use the same defaults until their Relation Manager settings are saved.
- The shared Detail RPC returns the selected display configuration with the record and its related records.
- Detail Page related groups follow configured Visibility and Display Order. Configured field selections control which related record fields are rendered. Empty related groups are omitted.
- A Contact target exposes contact actions only when `Contact Action` is selected. Raw phone, WhatsApp and map values remain action destinations, never public text.
- Gallery targets remain limited to Image and Video. Icon assets continue to use the existing Icon Media reference and are not Gallery relations.
- Native fields belonging to the Source Item are not Target Area fields. For example, Technician Name, Description and Skills / Expertise belong to the Technician record itself; they are not relations to another Technician.
- Same-module relations are prohibited in both the application rules and database constraints.

### Relation Target Display Field Catalogue

- What We Do — Name, Icon, Description.
- Related Products — Name, Icon, Description.
- Our Services — Name, Icon, Description.
- Our Products — Name, Icon, Description.
- Workshops — Name, Icon, Description, Location.
- Technicians — Name, Icon, Description, Skills / Expertise.
- Contacts — Name, Icon, Contact Type, Contact Action.
- Gallery — Name, Media, Media Type, Description.

### Current Data-Model Limits

- Technician and Workshop records currently have an Icon Media reference, not a separate Profile Photo field.
- Our Products currently has Name, Slug, Description and Icon Media reference; a Price field is not present.
- Related Products and Our Products currently do not have separate Image Media fields.
- These absent fields are not fabricated or displayed as if data exists. Adding Profile Photo, product Image or Price requires a separate data-model and content-editor update using the shared Media Uploader where applicable.


### Current List View Field Catalogue

- What We Do — Icon, Name.
- Related Products — Icon, Name.
- Our Services — Icon, Name, Description.
- Our Products — Icon, Name, Description.
- Workshops — Icon, Name, Location, Description.
- Technicians — Icon, Name, Skills / Expertise, Description.
- Contacts — Name, Call, WhatsApp and Open map actions; raw contact values are hidden.
- Gallery — Thumbnail, Name, Media Type.

### Native Detail Fields

- What We Do — Name, Icon, Description.
- Related Products — Name, Icon, Description.
- Our Services — Name, Icon, Description.
- Our Products — Name, Icon, Description.
- Workshops — Name, Icon, Description, Location, Map (Open map action).
- Technicians — Name, Icon, Description, Skills / Expertise, Phone Number (Call action), Whatsapp (WhatsApp action), Email (Email action).
- Contacts — Name, Contact Type, Contact Action.
- Gallery — Name, Media, Media Type, Description.

Native Detail Fields belong to their own record and are not offered as same-module Relation targets. Related module fields are configured separately in Relation Manager.
