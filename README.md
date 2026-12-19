# 3B TECH HUB

The current Notion workspace is the source of truth for the application catalog and shared design tokens.

## Canonical Notion sources

- **Page & Layout** — 7 Pages and 24 Layouts.
- **Element & Component** — 13 Elements and Components, including their Parts and Page/Layout assignments.
- **Standard Stylesheet** — 91 shared CSS variables and their values.

The generated configuration files in `config/` mirror these three sources. They do not add independent Pages, Layouts, Components, Areas, or placements.

## Application behavior

- Root is the application entry Page.
- Each Page and Layout renders its Document Title component where assigned.
- Page navigation is generated from the Page & Layout parent relationships.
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
