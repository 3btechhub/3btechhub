/**
 * Composition contract
 * - A parent owns its own rendering and remains usable with zero children.
 * - A child is rendered only through a declared parent -> child edge.
 * - Siblings are peers; they never import, call, or control one another.
 * - This graph is the only source of module relationships.
 */
export const relations = Object.freeze({
 "header-area": Object.freeze(["brand-logo-display","brand-title-display","notification-component"]),
 "notification-component": Object.freeze(["notification-panel"]),
 "navigation-component": Object.freeze(["navigation-panel"]),
 "footer-area": Object.freeze(["home-icon","account-icon","navigation-component"]),
 "user-profile-display": Object.freeze(["user-avatar","name-display","role-display","email-display","sign-out-button"]),
 "sign-in-form": Object.freeze(["email-input","password-input","form-actions"]),
 "sign-up-form": Object.freeze(["name-input","email-input","password-input","form-actions"]),
 "form-actions": Object.freeze(["sign-in-button","sign-up-button"]),
 "home-page": Object.freeze(["overview-layout"]),
 "account-page": Object.freeze(["sign-in-layout","sign-up-layout","profile-layout"]),
 "content-page": Object.freeze(["service-layout","product-layout","technician-layout","workshop-layout"]),
 "media-page": Object.freeze(["image-layout","video-layout","icon-layout"]),
 "preference-page": Object.freeze(["region-layout","language-layout","theme-layout","color-mode-layout"]),
 "customization-page": Object.freeze(["customization-layout"]),
 "administration-page": Object.freeze(["user-layout","role-layout","permission-layout"]),
 "settings-page": Object.freeze(["brand-layout","notification-layout","navigation-layout","activity-logs-layout"]),
 "root-shell-entry": Object.freeze(["dashboard-layout"]),
 "app-shell": Object.freeze(["main-area"]),
 "main-area": Object.freeze(["header-area","middle-area","footer-area"]),
 "middle-area": Object.freeze(["document-title-area","layout-pill-button","content-area"]),
 "content-area": Object.freeze(["page-content"]),
 "navigation-panel": Object.freeze(["navigation-links-section","navigation-preferences-section"]),
 "notification-panel": Object.freeze(["notification-empty"]),
 "sign-in-layout": Object.freeze(["sign-in-form"]),
 "sign-up-layout": Object.freeze(["sign-up-form"]),
 "profile-layout": Object.freeze(["user-profile-display"]),
 "dashboard-layout": Object.freeze(["page-title-card"]),
 "overview-layout": Object.freeze(["brand-intro-display"]),
 "service-layout": Object.freeze(["Create Form","Existing List"]),
 "product-layout": Object.freeze(["Create Form","Existing List"]),
 "technician-layout": Object.freeze(["Create Form","Existing List"]),
 "workshop-layout": Object.freeze(["Create Form","Existing List"]),
 "image-layout": Object.freeze(["Create Form","Existing List"]),
 "video-layout": Object.freeze(["Create Form","Existing List"]),
 "icon-layout": Object.freeze(["Create Form","Existing List"]),
 "region-layout": Object.freeze(["Create Form","Existing List"]),
 "language-layout": Object.freeze(["Create Form","Existing List"]),
 "theme-layout": Object.freeze(["Create Form","Existing List"]),
 "color-mode-layout": Object.freeze(["Create Form","Existing List"]),
 "user-layout": Object.freeze(["Create Form","Existing List"]),
 "role-layout": Object.freeze(["Create Form","Existing List"]),
 "permission-layout": Object.freeze(["Create Form","Existing List"]),
 "brand-layout": Object.freeze(["Brand Logo Uploader","Brand Favicon Uploader","Brand Title Editor","Brand Intro Editor"]),
 "notification-layout": Object.freeze(["Create Form","Existing List"]),
 "navigation-layout": Object.freeze(["Navigation Management"]),
 "activity-logs-layout": Object.freeze(["Activity Logs"])
});

const parentIndex = Object.freeze(Object.fromEntries(
 Object.entries(relations).flatMap(([parentId, children]) =>
  children.map(childId => [childId, Object.freeze([...(Object.entries(relations)
   .filter(([, siblings]) => siblings.includes(childId)).map(([candidate]) => candidate))])])
 ));

export function hasRelation(parentId,childId) {
 return Boolean(relations[parentId]?.includes(childId));
}
export function getChildren(parentId) {
 return relations[parentId] || Object.freeze([]);
}
export function getParents(childId) {
 return parentIndex[childId] || Object.freeze([]);
}
export function isChildOf(parentId,childId) {
 return hasRelation(parentId,childId);
}
export function getSiblings(parentId,childId) {
 return hasRelation(parentId,childId)
  ? Object.freeze(getChildren(parentId).filter(id => id !== childId))
  : Object.freeze([]);
}

/** Invoke a child only when its exact parent-child edge is declared. */
export function renderChild(parentId,childId,renderModule,props={}) {
 if (!hasRelation(parentId,childId)) return "";
 const renderer=renderModule?.[childId];
 return typeof renderer==="function"
  ? renderer({...props,parentId})
  : "";
}

/** Render the parent itself first-class, then provide any available children.
 * Missing children never suppress the parent's own output.
 */
export function renderParent(parentId,renderSelf,renderModule,props={},childProps={}) {
 if (typeof renderSelf !== "function") return "";
 const children=Object.fromEntries(getChildren(parentId).map(childId => {
  const childContext=typeof childProps==="function"
   ? childProps(childId,props)
   : (childProps[childId] ?? props);
  return [childId,renderChild(parentId,childId,renderModule,childContext)];
 }));
 return renderSelf({...props,children,childIds:getChildren(parentId)});
}

/** Backwards-compatible name; all child rendering remains relation-gated. */
export const renderRelation=renderChild;
