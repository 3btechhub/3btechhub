# Supabase migrations

The canonical structure is [Notion — Structure](https://app.notion.com/p/429ad32e35748146843acc9eb1a8eb3d). Keep that source page unchanged.

Migration files are append-only and correspond to the connected Supabase project's migration history. Existing migrations and business data must be preserved. Apply schema changes through a new migration; do not edit an already-applied migration to rewrite history.

## Canonical public table/view names

- Audit
- Icon
- Photo
- Video
- Region
- Language
- Theme
- Setting
- What We Do
- Product Category
- Our Products
- Workshops
- Technicians
- Gallery
- Contact
- User
- Role
- Permission

Normalized storage tables may retain internal names where they are implementation details. The public API exposes the exact canonical names above, with RLS/security-invoker behavior preserved.

## Latest alignment

- `20261203114050_align_structure_workshops_technicians_views`: Adds canonical `Workshops` and `Technicians` public views over existing normalized tables.
- `20261203114113_align_structure_workshops_technicians_views`: Records the idempotent re-application; no additional schema changes.
