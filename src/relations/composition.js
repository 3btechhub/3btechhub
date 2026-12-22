/**
 * Composition relations are the only place that declares which independent
 * modules may be nested inside another module. Modules do not import children.
 */
export const relations = Object.freeze({
  "header-area": Object.freeze([
    "brand-logo-display",
    "brand-title-display",
    "notification-component"
  ]),
  "footer-area": Object.freeze([
    "home-page",
    "account-page",
    "navigation-component"
  ]),
  "user-profile-display": Object.freeze([
    "user-avatar",
    "name-display",
    "role-display",
    "email-display",
    "sign-out-button"
  ])
});

/**
 * Render a child only when the relation is explicitly declared.
 * The renderer registry belongs to the application composition layer.
 */
export function renderRelation(parentId, childId, renderModule, props) {
  if (!relations[parentId]?.includes(childId)) return "";
  const renderer = renderModule?.[childId];
  return typeof renderer === "function" ? renderer(props) : "";
}
