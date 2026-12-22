/**
 * Central composition graph.
 * Every parent/child and sibling relationship is declared here only.
 * Feature modules never import another feature module.
 */
export const relations = Object.freeze({
  "header-area": Object.freeze([
    "brand-logo-display", "brand-title-display", "notification-component"
  ]),
  "footer-area": Object.freeze([
    "home-icon", "account-icon", "navigation-component"
  ]),
  "user-profile-display": Object.freeze([
    "user-avatar", "name-display", "role-display", "email-display", "sign-out-button"
  ]),
  "sign-in-form": Object.freeze([
    "email-input", "password-input", "form-actions"
  ]),
  "sign-up-form": Object.freeze([
    "name-input", "email-input", "password-input", "form-actions"
  ]),
  "form-actions": Object.freeze([
    "sign-in-button", "sign-up-button"
  ]),
  "account-page": Object.freeze([
    "sign-in-layout", "sign-up-layout", "profile-layout"
  ]),
  "home-page": Object.freeze(["dashboard-layout", "overview-layout"]),
  "content-page": Object.freeze(["service-layout", "product-layout", "technician-layout", "workshop-layout"]),
  "media-page": Object.freeze(["image-layout", "video-layout", "icon-layout"]),
  "preference-page": Object.freeze(["region-layout", "language-layout", "theme-layout", "color-mode-layout"]),
  "administration-page": Object.freeze(["user-layout", "role-layout", "permission-layout", "activity-logs-layout"]),
  "customization-page": Object.freeze(["customization-layout"]),
  "settings-page": Object.freeze(["brand-layout", "navigation-layout", "notification-layout"]),
  "root-shell-entry": Object.freeze(["page-title-card"]),
  "main-area": Object.freeze(["content-area"]),
  "content-area": Object.freeze(["document-title-area", "layout-pill-button", "page-content"]),
  "navigation-panel": Object.freeze(["navigation-links-section", "navigation-preferences-section"]),
  "notification-panel": Object.freeze(["notification-empty"])
});

export function hasRelation(parentId, childId) {
  return Boolean(relations[parentId]?.includes(childId));
}

export function getChildren(parentId) {
  return relations[parentId] || Object.freeze([]);
}

export function getSiblings(parentId, childId) {
  if (!hasRelation(parentId, childId)) return Object.freeze([]);
  return Object.freeze(getChildren(parentId).filter(id => id !== childId));
}

export function renderRelation(parentId, childId, renderModule, props) {
  if (!hasRelation(parentId, childId)) return "";
  const renderer = renderModule?.[childId];
  return typeof renderer === "function" ? renderer(props) : "";
}
