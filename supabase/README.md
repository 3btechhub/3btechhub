# Supabase

- The live Supabase project is the source of the deployed PostgreSQL schema, RLS policies, Auth triggers, storage rules, seed data and retention schedule.
- This repository intentionally contains no Supabase migration directory or backup branch.
- The `operations/owner-bootstrap.sql` script is a one-time operation for the single permanent, verified Owner Auth identity; it rejects any other account.
- The `invite-user` Edge Function verifies the caller through Supabase Auth and permits invitations only when the caller has the permanent Owner role.
- The application uses the Supabase publishable key only. A service-role or secret key is never included in browser code.
- All application tables in the exposed `public` schema have Row Level Security enabled.
- Storage buckets are private. Public display uses policy-checked signed URLs for Branding, Icons, Photos and Videos.
- Content keeps its shared profile fields. Workshop-specific fields are `location` and `map_url`; Technician-specific fields are `phone_number` and `whatsapp_link`. The Content Creator's Field Profile only controls which optional fields are shown; it does not create a Relation.
- Gallery Media Relation Creator uses the existing Module-to-Content Relation type. One Media Content record can be linked to more than one Gallery Module without duplicating its file.
- `Photo`, `Video` and `Icon` remain separate entities; there is no generic Media table.
- New Auth accounts receive the Member role through the Auth triggers. The permanent Owner account is excluded from automatic Member assignment.
- Run `npm test` and `npm run build` before deployment.
