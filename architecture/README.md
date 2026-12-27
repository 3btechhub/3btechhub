# 3B TECH HUB — Architecture Contract

This folder implements the Notion architecture contract as a framework-neutral JavaScript model.

## Independent entities

Shell, Page, View, Component, Area, Icon, Header Slot, and Footer Slot are separate records. A record's description must not prescribe what another record contains, owns, requires, or depends on. A slot is an empty placement point; its `contentRef` may reference any supported entity and does not assign a semantic role to that entity.

## Routing and file paths

- Shell: `/shell/{slug}/`
- Page: `/page/{slug}/`
- Component: `/component/{slug}/`
- View: `/{parent-page-slug}/{view-slug}/`
- Root View without a Parent Page: `/view/{view-slug}/`

Slugs are normalized to lowercase URL-safe identifiers. Non-Latin names receive deterministic identifiers, and duplicate slugs must be resolved before publication.

## View rules

- Every Page has at least one View.
- Every View has one Parent Page, except a root-level View.
- View Order is a positive integer and unique within its Page.
- Order 1 is the default View for that Page.
- The active View alone supplies the content rendered in the neutral Body area.

## Design

Shared design tokens remain in `standard-style.css`; `standard.css` is the stable entry point. Entity-specific styles must consume shared tokens rather than redefining global design values.

## Validation

Run `node architecture/validate.mjs`. The GitHub Actions workflow runs this check on every push and pull request.

## Data synchronization status

The architecture runtime is intentionally independent of Notion transport. Notion database rows should be synchronized into this model only after their records and relations have been read and validated; no placeholder records are treated as production data.
