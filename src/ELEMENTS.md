# 3B TECH HUB — Elements Registry

## Purpose
This document inventories implementation units used to build and operate the application. Elements are independent records; they are not pages, routes, areas, slots, or other structural containers. Structural placement is documented in [ARCHITECTURE.md](./ARCHITECTURE.md).

## Element categories
| Category | Record individually |
|---|---|
| Component | Reusable UI component, with source path and public inputs/outputs. |
| Icon | Icon asset or icon definition, including theme behavior where applicable. |
| Style File | Each stylesheet and its responsibility. |
| CSS Selector | Significant reusable selector/rule, when separately tracked. |
| CSS Variable | Theme/design token, with default and theme-specific values. |
| Function | Named function, responsibility, parameters, return value, and side effects. |
| Variable / Constant | Important state or configuration value, with scope and default. |
| Data Model | Collection/entity schema, fields, relationships, and constraints. |
| Service | Database, authentication, permissions, notification, storage, or API adapter. |
| Integration | External platform or SDK connection and its boundary. |
| Storage Key | Local/session storage key and serialized value shape. |
| Asset | Image, font, media, or other static resource. |
| Configuration | Build, deployment, environment, or runtime configuration. |

## Current implementation inventory (verified from main)
| Element | Source path | Current status / evidence |
|---|---|---|
| Application runtime unit | `src/core/app.js` | Implemented as one large compatibility unit; contains route/page configuration, state, API access, rendering, and interaction logic. Do not claim these concerns have already been extracted into separate modules. |
| Main stylesheet | `src/styles/main.css` | Implemented; contains global tokens, layout, component styling, and responsive-related rules. |
| Component style layer | `src/styles/components.css` | Implemented; currently contains focus-visible styling. |
| Theme style layer | `src/styles/theme.css` | File exists; inspect before treating it as a complete theme implementation. |
| Responsive style layer | `src/styles/responsive.css` | File exists; inspect before treating it as a complete responsive implementation. |
| Supabase API integration | `src/core/app.js` | API base URL and publishable key are currently defined in the runtime; move configuration to a dedicated safe config boundary in a later extraction. Never commit service-role secrets. |
| Browser persistence helpers | `src/core/app.js` | Local-storage get/set helpers and session state are implemented in the runtime. |
| Page and view configuration | `src/core/app.js` | Structural configuration, not a reusable UI Element; tracked in ARCHITECTURE.md rather than duplicated as Element records. |

## Element record standard
Each separately tracked Element should document:
- Exact name and category.
- Exact repository file path (and symbol/selector/key where applicable).
- Purpose and responsibility.
- Inputs, outputs, important variables, defaults, and value constraints.
- Dependencies and side effects.
- Related Architecture records where it is used.
- Status: Implemented, Placeholder Only, Documentation Only, or External Dependency.

## Separation and relationship rules
1. An Element describes **what implements behavior or presentation and how it works**.
2. A Page, View, Route, Area, Slot, or Layout describes **the application's structure** and belongs only in Architecture.
3. A component placed in a Slot is recorded once as an Element; its placement is a relationship to the structural Slot.
4. A function that resolves a Route is an Element; the Route itself is Architecture.
5. A CSS selector styling an Area is an Element; the Area is Architecture.
6. A data model used by a Page is an Element; the Page is Architecture.
7. Reused Elements must have one canonical record and multiple relationships, not duplicate records.
8. Do not mark a folder or empty README as an implemented component/module.
9. Only source-verified code is marked Implemented. Planned extractions remain Placeholder Only or Documentation Only.

## Extraction policy
Extract one implementation responsibility at a time from `core/app.js`, preserving existing behavior and testing each change. When an extraction changes source ownership, update the Element's path and dependencies. Do not change application structure merely because an implementation file moves.
