# Supabase schema

- The migration files in this folder reflect the current Notion-aligned public schema, policies, triggers, storage rules and seed data.
- The application uses the Supabase publishable key only. A service-role or secret key is never included in browser code.
- All application tables in the exposed `public` schema have Row Level Security enabled.
- Storage buckets are private. Public display uses policy-checked signed URLs for Branding, Icons, Photos and Videos.
- Content keeps its shared profile fields. Workshop-specific fields are `location` and `map_url`; Technician-specific fields are `phone_number` and `whatsapp_link`. The Content Creator's Field Profile only controls which optional fields are shown; it does not create a Relation.
- Gallery Media Relation Creator uses the existing Module-to-Content Relation type. One Media Content record can be linked to more than one Gallery Module without duplicating its file.
- `Photo`, `Video` and `Icon` remain separate entities; there is no generic Media table.
- The `invite-user` Edge Function is deployed with JWT verification and permits only the Owner to invite accounts. New invitations receive the Member role through the Auth trigger.
- The one-time Owner account assignment was completed against the existing business Auth account. Account identifiers and private credentials are intentionally not stored in source control.
- The project is deployed through the GitHub Pages workflow. Run `npm test` and `npm run build` before deployment.
