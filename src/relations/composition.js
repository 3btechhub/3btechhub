/**
 * The single source of truth for parent/child composition.
 * Array order is the sibling order. Modules never import or control peers.
 */
export const relations = Object.freeze({
 "header-area": Object.freeze(["brand-logo-display","brand-title-display","notification-component"]),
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
 "main-area": Object.freeze(["header-area","middle-area","footer-area"]),
 "middle-area": Object.freeze(["document-title-area","layout-pill-button","content-area"]),
 "content-area": Object.freeze(["page-content"]),
 "navigation-panel": Object.freeze(["navigation-links-section","navigation-preferences-section"]),
 "notification-panel": Object.freeze(["notification-empty"]),
 "dashboard-layout": Object.freeze(["page-title-card"]),
 "overview-layout": Object.freeze(["brand-intro-display"]),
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
export function hasRelation(parentId,childId){return Boolean(relations[parentId]?.includes(childId));}
export function getChildren(parentId){return relations[parentId]||Object.freeze([]);}
export function getSiblings(parentId,childId){return hasRelation(parentId,childId)?Object.freeze(getChildren(parentId).filter(id=>id!==childId)):Object.freeze([]);}
export function renderRelation(parentId,childId,renderModule,props){
 if(!hasRelation(parentId,childId)) return "";
 const renderer=renderModule?.[childId];
 return typeof renderer==="function"?renderer(props):"";
}
