# Supabase Implementation

## Source of truth

The only product and architecture source of truth is the [3B TECH HUB Notion page](https://app.notion.com/p/3B-TECH-HUB-438ad32e35748009a825c1be6ac1deb2).

- **Registry** defines the complete set of application entities and their identities.
- **Placement** defines where registered items are used, their relationship type, order, and placement behavior.
- **Specification** defines their structure, behavior, access rules, state, content, design, data, routing, security, and technical requirements.
- The generated snapshot at `src/configuration/notion-source.js` is the version-controlled representation of those three Notion data sources. Current snapshot totals: 342 Registry records, 105 Placement records, and 45 Specification records.
- GitHub code, Supabase schema, policies, functions, storage, and seed data are implementation targets—not independent sources of requirements. Every application feature and persistent entity must be traceable to the Notion Registry and governed by its Placement and Specification records. Do not introduce additional product features or database entities outside that source.
- Before removing a deployed object, verify its dependencies and preserve unrelated user-owned data. A missing Registry item is not, by itself, permission to delete live customer or account data.

## Database and security

- All application tables in the exposed `public` schema have Row Level Security enabled.
- The application uses the Supabase publishable key only. A service-role or secret key is never included in browser code.
- Storage buckets are private. Public display uses policy-checked signed URLs for Branding, Icons, Photos, and Videos.
- The registered roles are exactly Owner, Admin, Member, and Visitor. Owner is the single permanent role; new Owner accounts and Owner replacement are prohibited. New Auth accounts receive Member. Only Owner may promote a Member to Admin.
- Authorization is enforced by server/database policies and resource ownership; unregistered permissions default to deny.

## Registered content and media behavior

- Content stores registered user-facing and managed content. Workshop-specific fields are `location` and `map_url`; Technician-specific fields are `phone_number` and `whatsapp_link`.
- Media is the management location for Photo and Video resources. Photo and Video are independent resource records, not Content records. Their resources are managed only through the protected Media page.
- `gallery_media` links a Gallery Content record to exactly one Photo or Video resource. Gallery uses selected Media resources without duplicating the file.
- Public Photo/Video metadata and file access is restricted to resources mapped to Gallery Content the current Role and Region may view.
- Notifications retain Draft and Sent records, with target Roles and Regions. Draft creation, editing, and sending are separately permissioned. Recipient access requires both the effective Role and Region to match. Sent records are immutable through the client and eligible notifications are delivered through the registered Notification Area.

## Operations

- `operations/owner-bootstrap.sql` is a one-time operation for the single permanent, verified Owner Auth identity; it rejects any other account.
- The `invite-user` Edge Function verifies the caller through Supabase Auth and permits invitations only when the caller has the permanent Owner role.
- `operations/performance-indexes.sql` contains idempotent indexes for the two foreign keys identified by Supabase's database performance checks.
- Run `npm test` and `npm run build` before deployment.
