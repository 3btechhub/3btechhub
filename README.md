# 3B TECH HUB

A minimal blank website foundation. The current implementation contains the Root page, four blank layouts, and one shared Document Title component.

## Current pages

| Page | Source file | Published path |
|---|---|---|
| Root | `index.html` | `/` |
| Overview | `layouts/overview/index.html` | `/layouts/overview/` |
| Sign In | `layouts/sign-in/index.html` | `/layouts/sign-in/` |
| Sign Up | `layouts/sign-up/index.html` | `/layouts/sign-up/` |
| Profile | `layouts/profile/index.html` | `/layouts/profile/` |

## Shared component

`components/document-title.js` defines the `<document-title>` custom element.

- Reads the page name from the document's `<title>`.
- Displays that name centered at the top of the page.
- Uses heading accessibility semantics (`role="heading"`, `aria-level="1"`).
- Watches for document-title changes and refreshes the displayed name.
- Is loaded by Root and all four layouts.

Each page currently contains only its page title and the shared Document Title component. The layouts are intentionally blank shells; no forms, navigation, authentication, database integration, or additional page content has been added.

## Repository structure

```text
.
├── .github/
│   └── workflows/
│       └── deploy-pages.yml
├── components/
│   └── document-title.js
├── layouts/
│   ├── overview/
│   │   └── index.html
│   ├── sign-in/
│   │   └── index.html
│   ├── sign-up/
│   │   └── index.html
│   └── profile/
│       └── index.html
└── index.html
```

## Deployment

GitHub Actions workflow: `.github/workflows/deploy-pages.yml`

- Deploys on pushes to `main`.
- Can also be started manually with `workflow_dispatch`.
- Publishes the repository root to GitHub Pages.

Published site: https://3btechhub.github.io/3btechhub/

## Current implementation boundary

This repository records only the work implemented so far. The Notion Registry, Structure, Placement, and Specification databases/pages have not been implemented in this repository. No Supabase integration or application functionality is currently included.


## Floating navigation

`components/navigation.js` defines the shared `<site-navigation>` component. The deployment build injects it into every HTML page, so pages do not need manual navigation markup.

`scripts/build-navigation.py` scans all repository HTML pages, reads each document title, and generates `navigation.json` during deployment. The menu therefore reflects newly added or removed pages on the next deployment. It includes the Root page and every layout page.
