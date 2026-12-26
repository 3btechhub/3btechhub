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

## Migration policy
Extract one responsibility at a time. Preserve public behavior and validate each step before removing compatibility code. Update Elements Registry when implementation ownership changes and Structure Registry only when composition or structural boundaries change.
