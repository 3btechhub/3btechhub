# 3B TECH HUB

A blank website foundation with separate Registry, Structure, and Placement configuration.

## Source of truth

Notion is the authoritative source for application identity and configuration. The JSON files in `config/` are deployment copies of the approved Notion data:

- `registry.json` — item names and types.
- `structure.json` — structural hierarchy and order.
- `placement.json` — component assignments to structural positions.

Do not add an item to GitHub configuration unless it exists in the approved Notion source.

## Current structure

| Structure item | Parent | Order |
|---|---|---:|
| Root | — | 1 |
| Sign In | Root | 1 |
| Sign Up | Root | 2 |
| Profile | Root | 3 |

Each HTML page contains only its permanent structural mount. The mounts remain present even when no components are assigned.

## Placement

There are currently no active placements.

Components are not inserted automatically. The build process only loads a component when a valid, enabled Placement entry explicitly assigns a Registry Component to an existing Structure position.

- Empty placements leave the structural mount unchanged.
- Disabled placements are ignored.
- A missing component file or mount is skipped without removing its parent structure.
- Unsupported non-empty conditions are skipped safely; arbitrary code is never evaluated as a condition.

## Components

- `components/document-title.js` — optional Document Title component.
- `components/navigation.js` — optional Navigation component.

Both remain available in the repository but are not loaded unless Placement explicitly assigns them.

## Shared style

`styles/standard.css` contains the shared Inter typography and design tokens. The stylesheet is attached as a global document default; it does not define page structure or place UI components.

## Build and deployment

`scripts/build-navigation.py` validates Registry, Structure, and Placement separately, checks that each HTML page has a matching Structure node, and applies only valid enabled placements.

GitHub Actions workflow: `.github/workflows/deploy-pages.yml`

- Deploys on pushes to `main`.
- Can also be started manually with `workflow_dispatch`.
- Publishes `_site/` to GitHub Pages.

Published site: https://3btechhub.github.io/3btechhub/

## Current implementation boundary

The Root, Sign In, Sign Up, and Profile pages are empty structural shells. No authentication, forms, business content, or active UI component placements are implemented. Supabase functionality is not part of the current frontend build.
