# 3B TECH HUB

The current Notion workspace is the single source of truth for the application catalog and shared design tokens.

## Canonical Notion sources

- **Page & Layout** — 7 Pages and 24 Layouts (31 records).
- **Element & Component** — 13 records, including Parts and Page/Layout assignments.
- **Standard Stylesheet** — 91 shared CSS variables and their values.

Generated configuration files in `config/` mirror these three sources. They do not add independent Pages, Layouts, Components, Areas, or placements.

## Application structure

- Root is the application entry Page.
- Every Page and Layout uses the mandatory **Main Area**, **Document Title Area**, and **Navigation** structure.
- The shared **Gutter** token is the only horizontal page/layout gutter value; both Page and Layout use `var(--gutter)`.
- Each assigned Document Title component renders the current document title.
- Root Page Card reads the Supabase `page_catalog` and displays every non-Root record whose type is `Page`; Layout records are excluded. Each card is a button showing the Page name and navigates to that Page route.
- `page_catalog` mirrors the seven current Main Page records from Notion, including Root as the application entry Page.
- Component composition follows the Element & Component Parts relationships.
- Shared CSS custom properties are generated from Standard Stylesheet.
- In-app navigation uses buttons and explicit route changes. HTML anchor navigation is not used.

## Generated files

- `config/page-layouts.json`
- `config/element-components.json`
- `config/standard-stylesheet.json`
- `styles/standard.css`

## Deployment

GitHub Actions builds the static site with `scripts/build-navigation.py` and deploys it to GitHub Pages.
