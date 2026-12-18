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

## Current structure

| Structure item | Parent | Order | Enabled |
|---|---|---:|---|
| Root | — | 1 | true |
| Sign In | Root | 1 | true |
| Sign Up | Root | 2 | true |
| Profile | Root | 3 | true |

Each HTML page contains a permanent structural mount. The mount remains in the document even when its position is disabled or no component is assigned.

## Placement

There are currently no active placements.

Components are not inserted automatically. The build process only loads a component when a valid, enabled Placement entry explicitly assigns a Registry Component to an enabled Structure position.

- Empty placements leave the structural mount unchanged.
- Disabled placements are ignored without changing Structure.
- Placements targeting a disabled Structure position are not rendered.
- A missing component file or mount is skipped without removing its parent structure.
- Unsupported non-empty conditions are skipped safely; arbitrary code is never evaluated as a condition.

## Components

- `components/document-title.js` — optional Document Title component.
- `components/navigation.js` — optional Navigation component.

Both remain available in the repository but are not loaded unless Placement explicitly assigns them.

## Shared style

`styles/standard.css` contains the shared Inter typography and design tokens. The stylesheet is attached as a global document default; it does not define page structure or place UI components.

## Build and deployment

`scripts/build-navigation.py` validates Registry, Structure, and Placement separately, checks that each HTML page has a matching Structure node, applies Structure enabled states independently, and then applies only valid enabled placements.

GitHub Actions workflow: `.github/workflows/deploy-pages.yml`

- Deploys on pushes to `main`.
- Can also be started manually with `workflow_dispatch`.
- Publishes `_site/` to GitHub Pages.

Published site: https://3btechhub.github.io/3btechhub/

## Current implementation boundary

The Root, Sign In, Sign Up, and Profile pages are empty structural shells. No authentication, forms, business content, or active UI component placements are implemented. Supabase functionality is not part of the current frontend build.
