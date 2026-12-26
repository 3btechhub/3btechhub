# 3B TECH HUB — Source Architecture

The project maintains two linked registries:

- [STRUCTURE.md](./STRUCTURE.md) — the recursive composition model: Application, Root, Pages, Views, Routes, Areas, Slots, Layouts, and Workflows.
- [ELEMENTS.md](./ELEMENTS.md) — implementation definitions: Components, Icons, Styles, Functions, Variables, Data Models, Services, Integrations, Assets, and Configuration.

## The recursive composition rule
Structure and Element are contextual roles, not mutually exclusive categories.

Every child node is an Element relative to its Parent. If that node contains or arranges its own Children, it is also a Structure for that next level. For example, Header Area is a Structure; Search Slot is an Element inside Header and a Structure for the Search Component inside it; Search Component is an Element inside Search Slot and a Structure for its own Input and Action Slots.

A node has one canonical identity. Record parent/child composition in Structure Registry and link any reusable implementation definition through an Element reference. Do not duplicate records to represent the node's different contextual roles.

## Runtime entry points
- `core/app.js`: current application runtime, retained as a compatibility unit to preserve routing, rendering, authentication, Supabase calls, and interactions.
- `styles/main.css`: current main stylesheet.
- `styles/theme.css`, `styles/components.css`, and `styles/responsive.css`: stylesheet layers for progressive extraction and refinement.

## Source folder ownership
- `core/`: bootstrap, router, shared state, events, lifecycle, and constants.
- `pages/`: page and view entry points; keep Root separate from regular Pages.
- `modules/`: business-feature boundaries.
- `components/`: reusable UI component implementations.
- `services/`: database, authentication, permissions, notifications, storage, and API adapters.
- `styles/`: CSS rules, tokens, and theme layers.
- `data/`: registries, route/navigation definitions, defaults, and data definitions.
- `utils/`: helpers, validation, formatting, and device utilities.
- `assets/`: images, icons, fonts, and media.

Folder existence alone does not prove a module has been implemented. The current runtime remains concentrated in `core/app.js`; future extraction must be incremental and behavior-preserving.

## Shared Document Title Component

`components/document-title.js` exports one reusable Document Title Component. It receives the currently active View and displays only that View's name. It is independent of Areas: Header, Body, or another Area may consume the same definition, while placement remains a Structure/Area responsibility. The Component does not own placement, Page naming, Brand naming, routing, or browser-tab metadata.


## Migration policy
Extract one responsibility at a time. Preserve public behavior and validate each step before removing compatibility code. Update Elements Registry when implementation ownership changes and Structure Registry only when composition or structural boundaries change.

## Five complementary ownership principles

The architecture separates five concerns so that one layer does not take over another layer's responsibility:

| Principle | Owns | Rule |
|---|---|---|
| Context — Own Place | Scope and placement | Every Context has a defined place in the context hierarchy and a bounded scope. |
| Component — Own Function | Behavior and responsibility | Every Component owns its function and communicates through explicit interfaces. |
| Style — Own Visibility | Visual application scope | Every Style has a declared scope (Global, Theme, Area, or Component); this is not runtime show/hide behavior. |
| Structure — Own Composition | Arrangement | Parent/child relationships and ordering determine how instances are composed. |
| Element — Own Identity | Implementation identity | Reusable implementation definitions have one canonical record, referenced by instances. |

### Example
A Search Component instance is placed inside the Header's Search Slot by Structure. It belongs to the Search Context for its state and scope. The Component owns search behavior and exposes its interface. Its styles are scoped to Search, while shared design tokens may come from Global or Theme styles. None of these concerns needs to be duplicated inside another registry.

These principles are independent but connected through stable references. Context does not arrange children (Structure does); Structure does not implement component behavior (Component does); Component does not own unrelated visual rules (Style does); and a placement instance does not create a duplicate reusable Element definition.

