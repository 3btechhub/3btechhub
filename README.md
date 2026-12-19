# 3B TECH HUB

A blank website foundation with separate Registry, Structure, and Placement configuration.

## Source of truth

Notion is the authoritative source for application identity and configuration. The JSON files in `config/` are deployment copies of the approved Notion data:

- `registry.json` — item names and types.
- `structure.json` — structural hierarchy, order, and each position's independent enabled state.
- `placement.json` — component assignments and each assignment's independent enabled state.

Do not add an item to GitHub configuration unless it exists in the approved Notion source.

## Independent activation controls

Structure and Placement use separate switches:

- `structure.nodes[].enabled` controls the structural position (Area).
- `placement.placements[].enabled` controls the assigned component.
- Area ON + Component ON: render the component in the area when the placement is valid.
- Area ON + Component OFF: retain the area and leave it empty.
- Area OFF + Component ON: retain the component's enabled configuration but do not render it in the disabled area.
- Area OFF + Component OFF: hide the area and keep the component inactive.

Neither switch changes or deletes the other configuration. Disabling a structural position hides only its own structural mount; the parent and unrelated positions remain intact. A component is never moved to another position automatically.

## Current Page Layout structure

The published Page Layouts are Root, Sign In, Sign Up, Profile, and Maintenance. Every page has mandatory Navigation and Main Area. Document Title Area is mandatory on every page.

| Page Layout | Required structure |
|---|---|
| Root | Navigation; Main Area → Document Title Area, Module Grid Area |
| Sign In | Navigation; Main Area → Document Title Area, Sign In Area |
| Sign Up | Navigation; Main Area → Document Title Area, Sign Up Area |
| Profile | Navigation; Main Area → Document Title Area, Profile Area |
| Maintenance | Navigation; Main Area → Module Title Area → Document Title Area, Module Title Area, Sub Module Area |

Maintenance replaces the former Module Layout. The separate Sub Module Layout has been removed. Sub Module cards are displayed as static title cards inside Maintenance; they do not navigate to a deleted detail page.

The contents assigned to each Area remain independently defined. Empty or disabled Areas do not remove their parent page structure.
## Placement

Document Title is assigned to the Document Title Area on all five Page Layouts. Module Grid is assigned to Root Module Grid Area; Module Title Display and Sub Module Grid are assigned to their corresponding Areas on Maintenance.

The build process loads a page-scoped component only when a valid, enabled Placement entry explicitly assigns a Registry Component to an enabled Structure position.

- Empty placements leave the structural mount unchanged.
- Disabled placements are ignored without changing Structure.
- Placements targeting a disabled Structure position are not rendered.
- A missing component file or mount is skipped without removing its parent structure.
- Unsupported non-empty conditions are skipped safely; arbitrary code is never evaluated as a condition.
## Components

- `components/document-title.js` — Document Title component placed in each mandatory Document Title Area.
- `components/navigation.js` — global Navigation overlay, loaded on every published page.
- `components/module-cards.js` — Root Module Grid, Maintenance Module Title Display, and Maintenance Sub Module Grid.
- `components/auth.js` — Supabase Auth client for email/password registration, sign-in, persistent sessions, and authenticated Profile data.

Module cards use button-based navigation to Maintenance. Sub Module cards are non-interactive title displays. No HTML anchor elements are used for application navigation.
## Shared style

`styles/standard.css` contains the shared Inter typography and design tokens. The stylesheet is attached as a global document default; it does not define page structure or place UI components.

## Build and deployment

`scripts/build-navigation.py` validates Registry, Structure, and Placement separately, maps HTML documents to page-level Shell/Layout nodes, keeps child Area mounts inside their pages, applies each Structure enabled state independently, applies valid enabled placements to their exact Area mounts, and injects the global Navigation overlay outside each page's main Structure.

GitHub Actions workflow: `.github/workflows/deploy-pages.yml`

- Deploys on pushes to `main`.
- Can also be started manually with `workflow_dispatch`.
- Publishes `_site/` to GitHub Pages.

Published site: https://3btechhub.github.io/3btechhub/

## Current implementation boundary

The Sign In and Sign Up layouts use Supabase Auth email/password flows. Sign Up creates accounts with a server-assigned Member role. Profile requires a verified authenticated session and displays the current user in this order: Name | Profile Picture/Fallback Avatar; Email | Role. The profiles table uses Row Level Security and prevents users from changing their own role.

### Authentication routing

| Current route | Session state | Result |
|---|---|---|
| Root (/) | Signed out | Replace route with Sign In |
| Root (/) | Signed in | Replace route with Profile |
| Sign In | Signed out | Show Sign In form |
| Sign In | Signed in | Replace route with Profile |
| Sign Up | Signed out | Show Sign Up form |
| Sign Up | Signed in | Replace route with Profile |
| Sign Up submitted | Email confirmation required | Redirect to Sign In with confirmation notice |
| Email confirmation callback | Session established | Replace route with Profile |
| Profile | Signed out or invalid session | Replace route with Sign In |
| Profile | Signed in | Verify user, load own profile, then reveal page |

The auth-pending document state hides the body before first paint. The shared auth module resolves the persisted session and any required profile data before revealing the page, preventing unauthenticated content flashes and placeholder-to-user-data flashes. Route transitions use location.replace so Back does not reopen a protected or inappropriate auth route.
