# 3B TECH HUB

A page-and-layout based website foundation.

## Source of truth

The Notion **Page Layout** page is the approved taxonomy. Its headings are Pages and its bullets are Layouts. `config/page-layouts.json` is the deployment copy of that catalog.

The catalog contains:
- Root: Overview
- Account: Sign In, Sign Up, Profile
- Structure: Page, Layout, Section, Area
- Components: Button, Input, Form, Image, Text, Notification, Navigation
- Design: Color, Typography, Size, Spacing, Position, Responsive Design
- Content: Text, Images, Videos, Files
- Functionality: Conditions, Validation, Navigation
- Administration: User, Role, Permission
- Preference: Region, Theme, Language, Direction
- Setting: Brand, Feature, Activity

Repeated Layout labels such as Text and Navigation belong to their respective parent Pages; they are not duplicate Pages.

## Runtime structure

Every Page and every Layout occurrence in the approved catalog has a Structure definition with the same mandatory foundation:

```text
Page / Layout
└── Main Area
    ├── Navigation
    └── Document Title Area
```

The current published HTML documents remain Root, Sign In, Sign Up, and Profile. Sign In, Sign Up, and Profile remain Account layouts. The other catalog entries now have complete logical Structure foundations but are not published as individual HTML routes until they are implemented. Authentication, profile data, and role protections are retained.

## Registry, Structure, and Placement

- `config/registry.json` — implementation item identities and types.
- `config/structure.json` — Page and Layout hierarchy, mandatory structural areas, and the `rendered` flag that distinguishes published HTML documents from catalog-only definitions.
- `config/placement.json` — component assignments to exact structural areas.
- `config/page-layouts.json` — approved Page-to-Layout catalog.

Structure and Placement are independent. Disabling an area does not delete its placements; disabling a placement does not alter its area.

## Removed legacy system

The former Module and Sub Module system has been removed from the runtime and deployment configuration. This includes the old Root Module Grid, Module Area, Maintenance detail layout, module-card renderer, and the old `config/modules.json` catalog. Account authentication and profile functionality are not removed.

## Components

- `components/document-title.js` — Document Title component.
- `components/navigation.js` — global Navigation component.
- `components/auth.js` — Supabase email/password authentication and protected Profile behavior.

Application navigation uses non-anchor controls. HTML anchor elements are not used for application navigation.

## Build and deployment

Build script: `scripts/build-navigation.py`

GitHub Actions workflow: `.github/workflows/deploy-pages.yml`

- Deploys on pushes to `main`.
- Can also be started manually with `workflow_dispatch`.

Published site: https://3btechhub.github.io/3btechhub/

## Authentication

- Root redirects signed-out users to Sign In and signed-in users to Profile.
- Sign Up assigns the Member role server-side.
- Profile requires a verified authenticated session and loads the current user's own profile.
- Row Level Security prevents users from changing their own role.
- Sign Out ends the session.
