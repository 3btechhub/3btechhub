# 3B TECH HUB

## Source of truth

The current Notion source is **3B TECH HUB v1**. Its two databases are authoritative for the application catalog:

- **Page and Layout** — 31 records: Page/Layout identity, Parent/Child relations, Permission, and linked Element & Component records.
- **Element & Component** — 13 records: Element/Component identity, page/layout associations, Parts, and reverse relations.

The synchronized machine-readable catalog is `config/page-layouts.json`. It preserves the Notion names, types, relations, permissions, and component-part relations. Do not infer missing areas, order values, routes, behaviors, or visual styling from blank Notion page bodies.

## Current Page and Layout catalog

Pages:
- Root
- Account
- Content
- Preference
- Setting
- Administration
- Structure

Layouts:
- Profile
- Reset Password
- Sign Up
- Sign In
- Video
- User
- Navigation
- Page
- Color
- Brand
- Permission
- Notification
- Region
- Feature
- Activity
- Icon
- File
- Direction
- Role
- Layout
- Theme
- Relation
- Language
- Image

The Parent/Child relations in Notion define hierarchy. The database does not currently provide an explicit ordering property.

## Element & Component

The catalog distinguishes Element and Component records and retains their Parts and Page and Layout relations. Current composite components include:
- Document Title → Title Display
- Card Grid → Title Display
- Sign In Form → its linked parts
- Sign Up Form → its linked parts
- Reset Password Form → its linked parts

The exact complete relationships are stored in `config/page-layouts.json`; use that file rather than duplicating a partial list here.

## Synchronization policy

- Treat the current Notion databases as the source of truth for Page, Layout, Element, and Component catalog data.
- Do not add records or implementation details that are not represented in Notion.
- Preserve existing application/runtime files unless the Notion source explicitly specifies a change.
- Do not invent page order, areas, routes, actions, or component behavior where the source is silent.
- In-app navigation must use non-anchor controls and explicit route changes; do not use HTML anchor navigation.
