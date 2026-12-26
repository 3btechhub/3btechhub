# 3B TECH HUB — Architecture / Structure Registry

## Purpose
This document records the application's structural model: the containers, hierarchy, navigation boundaries, and relationships that organize the application. It does **not** inventory reusable implementation elements such as components, functions, CSS rules, variables, or services. Those belong in [ELEMENTS.md](./ELEMENTS.md).

## Structural model
- **Application** — the complete 3B TECH HUB product.
- **Root Page** — the application-level management entry point. Its Dashboard is a Root Page View, not a Home Page View.
- **Regular Page** — a navigable page such as Home, Account, Settings, Content, Media, Preferences, Customization, or Administration.
- **View** — a screen/state belonging to a Page. Home has exactly Overview, List, and Detail as its general view types; its domain destinations (Service, Product, Technician, Workshop, Gallery) are feature destinations and must not be confused with the Root Dashboard.
- **Route** — a URL/path mapped to a structural destination, with access requirements.
- **Area** — a named region within a page layout (for example Header, Content, Footer, or a floating area).
- **Slot** — a named placement within an Area, with an assigned purpose.
- **Layout** — the arrangement and sizing rules connecting Areas and Slots.
- **Workflow** — a user-facing sequence crossing routes, pages, or views.

## Current source evidence
The current runtime is still concentrated in `core/app.js`. Its `pages` and `views` definitions are structural configuration, while its rendering and behavior functions are implementation elements. The folder layout is an extraction target; README-only folders are not evidence of completed modules.

| Structural concern | Current source evidence | Notes |
|---|---|---|
| Application runtime entry | `core/app.js` | Existing runtime file; still a compatibility unit. |
| Regular Page definitions | `pages` array in `core/app.js` | Page names and base paths. |
| View/route definitions | `views` array in `core/app.js` | Names, paths, parent page and allowed roles. |
| Data collection definitions | `specs` object in `core/app.js` | Describes managed data collections; detailed data models belong in Elements documentation. |
| Root Dashboard | Root route entry in `views` | Separate from the Home Page and Home Page Views. |
| Areas and Slots | Not yet extracted into dedicated structural registry | Do not infer implementation from a folder name or visual styling. |

## Structural rules
1. Structure describes **where things belong and how they relate**, not how they are coded.
2. Root Page is separate from regular Pages and is excluded from PageCard listings.
3. Dashboard belongs to the Root Page; it is not a Home Page View.
4. Home has exactly three general Views: Overview, List, and Detail.
5. A route points to a structural destination and carries its access policy; route resolution and permission-checking functions are implementation elements.
6. Areas and Slots are separate structural records. A component placed in a Slot remains an Element.
7. A structural record may reference many Elements. The same Element may be reused by multiple structural records; do not duplicate it.
8. Record only structures supported by source code or an explicitly approved architecture decision. Mark planned/unimplemented structure clearly.

## Folder ownership (structural organization)
- `core/` — application bootstrap and cross-cutting runtime coordination.
- `pages/` — page and view entry points; Root remains distinct from regular pages.
- `modules/` — business-feature boundaries.
- `services/` — external and infrastructure service boundaries.
- `components/` — reusable interface-element implementations.
- `styles/` — visual rules and theme layers.
- `data/` — structural configuration and data definitions.
- `utils/` — shared implementation helpers.
- `assets/` — static media resources.

Folder ownership is a source-code organization rule, not a list of runtime pages or UI components.

## Change policy
Update this registry when the page/view hierarchy, route map, areas, slots, layouts, or workflow boundaries change. Update [ELEMENTS.md](./ELEMENTS.md) when implementation units change. Cross-reference the two; never merge their inventories.
