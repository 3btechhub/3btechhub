# 3B TECH HUB — Elements Registry

## Purpose
This registry inventories implementation definitions: reusable components, icons, styles, functions, variables, data models, services, integrations, and assets. The recursive placement/composition of instances belongs in [STRUCTURE.md](./STRUCTURE.md).

## Important distinction: implementation Element vs composition node
The word **Element** has two related but different uses:
1. **Composition role** — any child node is an Element relative to its Parent. A Slot can be an Element inside Header.
2. **Implementation record** — a concrete reusable code unit, such as a component definition, icon, function, stylesheet, or service.

A composition node may have both roles: for example, Search Slot is an Element relative to Header and a Structure for its children. Its implementation, if any, is separately linked through an `elementRef`. Do not create duplicate implementation records for each placement.

## Element categories
| Category | Record individually |
|---|---|
| Component Definition | Reusable UI component implementation, source path, public inputs/outputs. |
| Icon | Icon asset or definition, including theme behavior where applicable. |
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

A component **instance** placed in a particular Slot is a composition node in Structure Registry. The reusable component **definition** is an implementation Element here. Multiple instances can reference one component definition.

## Current implementation inventory (verified from main)
| Element | Source path | Current status / evidence |
|---|---|---|
| Application runtime unit | `src/core/app.js` | Implemented as one large compatibility unit; contains route/page configuration, state, API access, rendering, and interaction logic. Do not claim these concerns have already been extracted. |
| Main stylesheet | `src/styles/main.css` | Implemented; contains global tokens, layout, component styling, and responsive-related rules. |
| Component style layer | `src/styles/components.css` | Implemented; currently contains focus-visible styling. |
| Theme style layer | `src/styles/theme.css` | File exists; inspect before treating it as a complete theme implementation. |
| Responsive style layer | `src/styles/responsive.css` | File exists; inspect before treating it as a complete responsive implementation. |
| Supabase API integration | `src/core/app.js` | API base URL and publishable key are currently defined in the runtime. Never commit service-role secrets. |
| Browser persistence helpers | `src/core/app.js` | Local-storage get/set helpers and session state are implemented in the runtime. |
| Page and view configuration | `src/core/app.js` | Structural configuration; tracked in Structure Registry, not duplicated as implementation Elements. |

## Document Title Component

| Field | Definition |
|---|---|
| Element ID | `component.document-title` |
| Name | Document Title |
| Category | Component Definition |
| Source | `src/components/document-title.js` |
| Status | Implemented |
| Responsibility | Display only the name of the currently active View. |
| Input | The active View record (the runtime supplies the resolved View). |
| Output | An escaped `<span class="document-title">` containing the View name. |
| Ownership | The Component owns title presentation only; it does not own an Area, route, placement, or layout. |
| Current consumer | Header Area, through the shared Header title slot. |
| Reuse | Any Area, including Header or Body, may consume the same Component definition. Do not create Area-specific copies. |

The Document Title Component is independent of Areas. An Area chooses whether and where to place its output; it cannot change the Component's responsibility. The Component does not display the Page name, Brand name, or a combined Page/View title. Browser-tab metadata remains a separate document-level concern.

## Element record standard
Each implementation Element should document:
- Stable Element ID, exact name, and category.
- Exact repository file path and symbol/selector/key where applicable.
- Purpose and responsibility.
- Inputs, outputs, important variables, defaults, and value constraints.
- Dependencies and side effects.
- Related Structure node IDs where it is used.
- Status: Implemented, Placeholder Only, Documentation Only, or External Dependency.

## Relationship rules
1. Reusable implementation definitions are recorded once, even when used in many places.
2. A Structure node may reference an implementation Element using `elementRef`.
3. A component instance is not the same thing as its reusable component definition.
4. A function that resolves a Route is an Element; the Route itself is a Structure record.
5. A CSS selector styling an Area or Slot is an Element; the Area or Slot is a composition node.
6. A data model used by a Page is an Element; the Page is a Structure record.
7. Do not classify a Slot's implementation role from its name alone. Its composition role is defined by its parent/children in Structure Registry.
8. Do not mark a folder or empty README as an implemented component/module.
9. Only source-verified code is marked Implemented. Planned extractions remain Placeholder Only or Documentation Only.

## Extraction policy
Extract one implementation responsibility at a time from `src/core/app.js`, preserving behavior and testing each change. When an implementation moves, update its source path and dependencies here. Update Structure Registry only if the application's composition or structural boundaries change.

## Ownership principles for implementation Elements

### Context — Own Place
A Context defines the place and scope in which related state, configuration, and behavior operate. Document its parent scope, owned data, and any explicitly exposed interface. Context-local information should not become global or leak into sibling Contexts implicitly.

### Component — Own Function
A Component owns its specific responsibility and exposes a defined interface (inputs, outputs, events, or callbacks). Keep its internal behavior encapsulated. Other Components should communicate through documented interfaces rather than manipulating each other's private state or implementation.

### Style — Own Visibility
A Style definition owns an explicit **application scope**: where its visual rules are allowed to apply. This phrase refers to style scope/encapsulation, not whether a UI element is visible or hidden at runtime.

| Style scope | Applies to |
|---|---|
| Global | Application-wide foundations and shared tokens |
| Theme | Theme-dependent values, including Light/Dark variants |
| Area | One named Area, such as Header or Footer |
| Component | One reusable Component or its instances |

Prefer the narrowest suitable scope. Avoid broad selectors and unintended cross-component styling. Theme changes may update colors and tokens without breaking component ownership or scope boundaries.

### Record these ownership details
For Context Elements, record parent scope, owned state/configuration, and exposed interfaces. For Component Definitions, record one primary responsibility and public inputs/outputs. For Style Elements, record scope, target selectors/tokens, theme variants, and affected structural node IDs.

