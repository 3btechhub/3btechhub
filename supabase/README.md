# Supabase

- The live Supabase project is the source of the deployed PostgreSQL schema, RLS policies, Auth triggers, storage rules, seed data and retention schedule.
- This repository intentionally contains no Supabase migration directory or backup branch.
- The `operations/owner-bootstrap.sql` script is a one-time operation for the single permanent, verified Owner Auth identity; it rejects any other account.
- The `invite-user` Edge Function verifies the caller through Supabase Auth and permits invitations only when the caller has the permanent Owner role.
- The application uses the Supabase publishable key only. A service-role or secret key is never included in browser code.
- All application tables in the exposed `public` schema have Row Level Security enabled.
- Storage buckets are private. Public display uses policy-checked signed URLs for Branding, Icons, Photos and Videos.
- Content keeps its shared profile fields. Workshop-specific fields are `location` and `map_url`; Technician-specific fields are `phone_number` and `whatsapp_link`. The Content Creator's Field Profile only controls which optional fields are shown; it does not create a Relation.
- Media is a website feature, not a Content Module or Content Type. `photo` and `video` are independent resource tables without a Content foreign key. Their records are listed and managed only in the protected Media Management Page.
- `gallery_media` maps a Gallery Content record to exactly one Photo or Video resource. Mapping selection/list lives in Content Management; the Media Management Page only uploads and manages Photo/Video. A resource may be reused by multiple Gallery Content records without duplicating its file. Deleting Gallery Content removes its mapping but preserves the Media resource; deleting a Media resource removes its mappings. This mapping is separate from Module-to-Content and Content-to-Content Relation types.
- Public Photo/Video metadata and file access is restricted to resources mapped to Gallery Content the current Role and Region may view. Accounts with the relevant Media read permission can manage/view Media in the Media Management Page.
- `notification` stores Draft and Sent Notification records, target Role names, target Region codes, creator, creation/update times and sent time. Recipient RLS requires both the current effective Role and selected Region to match; Global Region is available to every Region, including unauthenticated Visitors.
- Notification Draft creation, editing and sending are separate permissions. Every created Draft and Sent record remains saved; Sent records are immutable through the client. The `send_notification(uuid)` function checks the dedicated `notification.send` permission.
- The Notification table is included in Supabase Realtime so newly sent, eligible notifications can refresh the Header list and show a Toast.
- New Auth accounts receive the Member role through the Auth triggers. The permanent Owner account is excluded from automatic Member assignment.
- Run `npm test` and `npm run build` before deployment.
