# 3B TECH HUB source architecture

This is the first behavior-preserving migration step from root-level app.js and style.css.

## Runtime entry points
- core/app.js: current application runtime, moved intact to preserve routing, rendering, authentication, Supabase calls, and interactions.
- styles/main.css: current stylesheet, moved intact to preserve the existing visual system.
- styles/theme.css, styles/components.css, and styles/responsive.css: extension layers for subsequent extraction.

## Module ownership
- core/: bootstrap, router, shared state, events, lifecycle, constants.
- services/: database, authentication, permissions, notifications, storage, API.
- components/: reusable interface elements grouped by component.
- pages/: Root, Home, and other page/view implementations.
- modules/: business capabilities such as users, roles, content, media, preferences, and management.
- data/: registries, routes, navigation definitions, and defaults.
- utils/: helpers, validation, formatting, and device utilities.
- assets/: images, icons, fonts, and media.

## Migration policy
Do not split tightly coupled runtime functions using simple text matching. Extract one responsibility at a time, preserve public behavior, and validate each step before removing compatibility code. The runtime remains a compatibility unit in this first migration commit; the directory layout is established without claiming all runtime modules have already been separated.
