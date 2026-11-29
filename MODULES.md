# 3B TECH HUB — Website & Dashboard

## Public Website

- Home — `/home/overview`
- What We Do — `/what-we-do`
- Related Products — `/related-products`
- Our Services — `/our-services`
- Our Products — `/our-products`
- Workshops — `/workshops`
- Technicians — `/technicians`
- Contacts — `/contacts`
- Gallery — `/gallery`

Home Overview shows these sections only when visible records exist. Section titles are left-aligned. A contextual View All action appears only when records exceed the preview limit. Public contact values are never printed as text; only relevant contact actions are exposed.

## Content Model

- What We Do stores action categories such as Buy & Sell, Setup & Installation, and Repair & Maintenance.
- Related Products stores product families such as Phone, Television, and Satellite Dish.
- Our Services stores actual service offerings.
- Our Products stores sellable items and replacement parts.
- Workshops, Technicians, Contacts and Media remain separate content entities.
- Relations is the central entity-to-entity relationship manager.
- Each Our Service can relate to What We Do and one or more Related Products.
- An Our Product may relate to its matching Related Product family.
- List and Detail interfaces use the shared content components. Related records are shown without explanatory headings.
- Empty public sections are hidden. Item cards do not repeat the section name.

## Dashboard

- General — Overview, Customization, Preference, Settings, Audits.
- Content — Relation, What We Do, Related Products, Our Services, Our Products, Workshops, Technicians, Contacts, Media.
- Administration — Users, Roles, Permissions.

Dashboard routes require authentication, Owner/Admin role access and the relevant central permission. Icon and image fields use the shared Media Uploader. Each content record has a unique Icon reference.

## Media

- Photos — Image
- Videos — Video
- Icons — Icon
- Documents — Document

The existing Media table and private Storage bucket remain the shared source. Signed URLs are used for visible assets; raw storage paths are not public links. Public Gallery includes visible Images and Videos only.

## Shared Implementation

- Routing: `src/root/index.jsx`
- Navigation: `src/components/navigation/index.jsx`
- Public Home: `src/pages/home/overview.jsx`
- Content data and relation logic: `src/services/records.js`
- Shared Media Uploader: `src/components/media-uploader/`
- Supabase migrations: `supabase/migrations/`
