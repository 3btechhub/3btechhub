# 3B TECH HUB — Structure Registry

## Purpose
This registry describes the recursive composition of the application: what contains what, where each node belongs, and how nested areas, slots, and components are arranged. Implementation details remain in [ELEMENTS.md](./ELEMENTS.md).

## Core rule: a node can be both an Element and a Structure
**Element** and **Structure** are contextual roles, not mutually exclusive object types.

- Relative to its Parent, every child node is an **Element**: it is one item placed inside the Parent.
- A node that owns or arranges its own Children is also a **Structure**: it defines the composition of its own internal level.
- Therefore, the same canonical node can be an Element in its parent's composition and a Structure for its own children.
- Do not create duplicate records just because a node has both roles. Give it one stable identity and record its parent/child relationships.

A useful test:
1. Ask, "What is this node inside its Parent?" — its answer is its Element role in that parent.
2. Ask, "Does this node organize or contain child nodes?" — if yes, it also has a Structure role.

## Example: recursively composed Header
```text
Application
└── Header Area                         [Structure]
    ├── Logo Slot                       [Element of Header]
    │   └── Logo                        [Element of Logo Slot]
    │
    ├── Search Slot                     [Element of Header]
    │   └── Search Component            [Element of Search Slot]
    │       ├── Input Slot              [Element of Search Component]
    │       │   └── Search Input        [Element of Input Slot]
    │       └── Action Slot             [Element of Search Component]
    │           └── Search Icon         [Element of Action Slot]
    │
    └── Account Slot                    [Element of Header]
        └── Account Button              [Element of Account Slot]
```

In this example:
- Header Area is a Structure because it organizes its slots.
- Search Slot is an Element relative to Header, and is also a Structure because it contains Search Component.
- Search Component is an Element relative to Search Slot, and is also a Structure because it arranges Input Slot and Action Slot.
- Input Slot and Action Slot are each Elements relative to Search Component; each is also a Structure if it contains a child.
- Search Input and Search Icon are leaf Elements in this example; they do not need to be Structures unless they themselves contain meaningful child nodes.

The word "Slot" does not automatically mean only Structure or only Element. Its role depends on its parent and whether it composes children.

## Structural vocabulary
- **Application** — the complete product boundary.
- **Root Page** — application-level management entry point. Its Dashboard is a Root Page View, not a Home Page View.
- **Regular Page** — a navigable page such as Home, Account, Settings, Content, Media, Preferences, Customization, or Administration.
- **View** — a screen/state belonging to a Page. Home has exactly Overview, List, and Detail as its general view types.
- **Route** — a URL/path mapped to a structural destination, with access requirements.
- **Area** — a named region in a Page or Layout, such as Header, Content, Footer, or a floating area.
- **Slot** — a named placement within a parent Area or Component. A Slot can contain one or more child nodes and therefore can itself be a Structure.
- **Component node** — a component instance placed in a Slot or another composition node. It is an Element relative to its Parent; if it has internal slots/children, it is also a Structure.
- **Layout** — arrangement and sizing rules connecting structural nodes.
- **Workflow** — a user-facing sequence crossing routes, pages, or views.

## Registry record model
Each composition node should have one canonical identity and may carry these fields:
- `id` — stable unique identifier.
- `name` — human-readable name.
- `nodeType` — Area, Slot, ComponentInstance, Page, View, Layout, or another approved structural node type.
- `parentId` — immediate parent node, if any.
- `childIds` — ordered child node references.
- `elementRef` — optional link to the reusable implementation Element that renders/implements this node.
- `roles` — contextual roles such as `ElementInParent` and/or `StructureWithChildren`.
- `status` — Implemented, Planned, Placeholder Only, or Documentation Only.
- `sourcePath` — source evidence when implemented.

The node's identity is recorded once. Parent/child links describe composition; `elementRef` links to the implementation inventory. A structural instance and a reusable component definition are not the same record.

## Current source evidence
The current runtime remains concentrated in `src/core/app.js`. Its `pages` and `views` definitions are structural configuration, while rendering and behavior functions are implementation Elements. The folder layout is an extraction target; README-only folders are not evidence of completed modules.

| Structural concern | Current source evidence | Notes |
|---|---|---|
| Application runtime entry | `src/core/app.js` | Existing runtime file; still a compatibility unit. |
| Regular Page definitions | `pages` array in `src/core/app.js` | Page names and base paths. |
| View/route definitions | `views` array in `src/core/app.js` | Names, paths, parent page and allowed roles. |
| Data collection definitions | `specs` object in `src/core/app.js` | Data schema definitions are tracked as Elements. |
| Root Dashboard | Root route entry in `views` | Separate from Home and its views. |
| Areas and Slots | Not yet extracted into a dedicated composition model | The recursive model above is the approved design rule, not a claim that runtime nodes already exist. |

## Shared Document Title Component reference

- Canonical implementation reference: `component.document-title` in [ELEMENTS.md](./ELEMENTS.md).
- The Document Title Component is an independent reusable implementation; it is not a child of Header, Body, or any other Area.
- The active View supplies its current View record to the shared Component. The Component displays only that View's name.
- Areas may create placement instances that reference the same `elementRef: component.document-title`. Header currently consumes it through the shared Header title slot. Body and other Areas may consume the same definition when their composition is configured; that does not create a new component or change its behavior.
- The active View is runtime input, not ownership: all Views resolve to the same Component definition. No View implements or overrides the Document Title logic.


## Structural invariants
1. Root Page is separate from regular Pages and excluded from PageCard listings.
2. Dashboard belongs to the Root Page; it is not a Home Page View.
3. Home has exactly three general Views: Overview, List, and Detail.
4. Home's Service, Product, Technician, Workshop, and Gallery destinations must not be confused with the Root Dashboard.
5. A Route is structural configuration; the function resolving it is an implementation Element.
6. An Area, Slot, or component instance may be both an Element relative to its Parent and a Structure for its own Children.
7. A node with no meaningful children is a leaf Element; do not invent an empty Structure for it.
8. Parent/child composition and reusable implementation definitions must be linked, not duplicated.
9. A Slot is a placement/composition node, not automatically a reusable UI component implementation.
10. Record only source-verified structures as Implemented. Mark approved but unbuilt models as Planned or Documentation Only.

## Folder ownership
- `core/` — bootstrap and cross-cutting runtime coordination.
- `pages/` — page and view entry points; Root remains distinct from regular pages.
- `modules/` — business-feature boundaries.
- `services/` — external and infrastructure service boundaries.
- `components/` — reusable UI component implementations.
- `styles/` — visual rules and theme layers.
- `data/` — structural configuration, registry data, and data definitions.
- `utils/` — shared implementation helpers.
- `assets/` — static media resources.

Folder ownership is a source-code organization rule, not a list of runtime pages or UI components.

## Change policy
Update this registry when pages, views, routes, areas, slots, layouts, or composition relationships change. Update [ELEMENTS.md](./ELEMENTS.md) when reusable implementation units change. Cross-reference using stable IDs; do not duplicate the same node or component definition across registries.

## Separation of ownership: Context, Component, and Style

The composition model also follows three independent ownership rules:

- **Context — Own Place:** each Context has a defined place and scope in the application hierarchy. A child Context belongs to its declared parent; its state and configuration should not leak into unrelated Contexts by default.
- **Component — Own Function:** each Component owns a clearly defined responsibility. It exposes deliberate inputs and outputs and should not reach into another Component's internal implementation to control its work.
- **Style — Own Visibility:** each Style definition has an explicit application scope that determines where its visual rules apply. This means style visibility/scope, not whether a UI element is shown or hidden.

Example:
```text
Application Context
└── Header Context
    ├── Logo Context
    ├── Search Context
    └── Account Context
```

| Concern | Ownership rule | Practical meaning |
|---|---|---|
| Context | Own Place | Declare where it belongs and the boundary of its scope. |
| Component | Own Function | Keep one clear responsibility and a defined interface. |
| Style | Own Visibility | Scope visual rules to Global, Area, Component, or Theme. |
| Structure | Own Composition | Define parent/child placement and ordering. |
| Element | Own Identity | Maintain one canonical identity for each implementation definition. |

These are complementary concerns, not competing classifications. A Component instance can be placed by Structure, operate within a Context, and receive scoped Styles without those responsibilities being merged into one record.

### Context and style scope rules
1. Context placement must be explicit through parent/child relationships or a documented application-level scope.
2. Context-local state/configuration is private to that scope unless intentionally exposed through an interface.
3. Component behavior belongs to the Component; composition decides where the instance is placed.
4. Style scope must be explicit: Global, Theme, Area, or Component. Prefer the narrowest scope that satisfies the design.
5. Component- or Area-scoped styles must not unintentionally affect unrelated components or areas.
6. Theme styles may alter tokens and visual values for Light/Dark modes while preserving the same scope boundaries.
7. Do not confuse Style scope with runtime UI visibility controls such as display, hidden, or conditional rendering.

