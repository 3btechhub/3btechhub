# 3B TECH HUB — Notion Snapshot

The current implementation mirrors the 2026-12-27 Notion records:

- 3 Shells: Header, Body, Footer.
- 8 Pages and 30 Views; every Page has an Order 1 default View.
- Home is the root Page; Overview is its default View.
- 1 Area (Navigation Menu), 1 Component (Document Title), and 1 Icon (Navigation).
- 5 Header Slots and 5 Footer Slots. Header Slots are empty; Footer Slots 1–4 are empty; Footer Slot 5 opens Navigation Menu and contains the Navigation Icon.
- 55 CSS design tokens from the standard.css database. Their Notion status is Draft.

Navigation links are generated from the Page and View snapshot. The Navigation Menu is rendered inside the Body Shell. Page and View content is rendered only in Body; Header and Footer remain floating Shell regions.

Run `node architecture/validate-notion-spec.mjs` to validate the snapshot.
