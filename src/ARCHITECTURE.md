# 3B TECH HUB source architecture

The source architecture separates **application structure** from **implementation elements**. These are different inventories and must never be mixed.

- [ARCHITECTURE.md](./ARCHITECTURE.md) — structural model: Root, Pages, Views, Routes, Areas, Slots, Layouts, and Workflows.
- [ELEMENTS.md](./ELEMENTS.md) — implementation inventory: Components, Icons, Styles, Functions, Variables, Data Models, Services, Integrations, Assets, and Configuration.

## Runtime entry points
- `core/app.js`: current application runtime, retained as a compatibility unit to preserve existing routing, rendering, authentication, Supabase calls, and interactions.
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
Extract one responsibility at a time. Preserve public behavior and validate each step before removing compatibility code. Update the Elements registry when implementation ownership changes and the Architecture registry only when structural boundaries change.
