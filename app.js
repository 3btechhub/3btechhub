import { createRouter } from "./src/core/router.js";
import { escapeHtml } from "./src/core/html.js";
import { createColorModeManager } from "./src/features/theme/color-mode.js";
import { createAuthActions } from "./src/features/auth/auth-actions.js";
import { createSessionInitializer } from "./src/features/auth/session.js";
import { createInteractionBinder } from "./src/features/interactions/interaction-binder.js";
import { createFloatingPanelController } from "./src/features/interactions/floating-panel-controller.js";
import { registry } from "./src/registry.js";
import { hasRelation, renderChild, renderRelation } from "./src/relations/composition.js";
import { pageLayout } from "./src/pages/index.js";
import { layoutPermissions } from "./src/layouts/index.js";
import { contentByLayout, formComponents } from "./src/components/assignments.js";
import { renderFixedSlotGrid as renderFixedSlotGridModule, renderHeader as renderHeaderModule, renderFooter as renderFooterModule, renderDocumentTitleDisplay as renderDocumentTitleDisplayModule, renderLayoutPillButton as renderLayoutPillButtonModule, renderContentArea as renderContentAreaModule, renderNavigationPanel as renderNavigationPanelModule, renderNotificationPanel as renderNotificationPanelModule } from "./src/areas/index.js";
import { renderPageTitleCard as renderPageTitleCardModule, renderBrandIntroDisplay, renderForm as renderFormModule, renderUserProfile as renderUserProfileModule } from "./src/components/index.js";
import { renderBrandLogoDisplay } from "./src/components/brand-logo-display.js";
import { renderBrandTitleDisplay } from "./src/components/brand-title-display.js";
import { renderNotificationIcon } from "./src/components/notification-icon.js";
import { renderNavigationIcon } from "./src/components/navigation-icon.js";
import { renderUserAvatar } from "./src/components/user-avatar.js";
import { renderNameDisplay } from "./src/components/name-display.js";
import { renderRoleDisplay } from "./src/components/role-display.js";
import { renderEmailDisplay } from "./src/components/email-display.js";
import { renderSignOutButton } from "./src/components/buttons/sign-out-button.js";
import { renderEmailInput } from "./src/components/inputs/email-input.js";
import { renderPasswordInput } from "./src/components/inputs/password-input.js";
import { renderNameInput } from "./src/components/inputs/name-input.js";
import { renderSignInButton } from "./src/components/buttons/sign-in-button.js";
import { renderSignUpButton } from "./src/components/buttons/sign-up-button.js";
import { renderFormActions } from "./src/components/form-actions.js";
import { renderHomeIcon } from "./src/components/home-icon.js";
import { renderAccountIcon } from "./src/components/account-icon.js";
import { renderSignInForm } from "./src/components/forms/sign-in-form.js";
import { renderSignUpForm } from "./src/components/forms/sign-up-form.js";
import { renderNavigationLinksSection } from "./src/areas/navigation-links-section.js";
import { renderNavigationPreferencesSection } from "./src/areas/navigation-preferences-section.js";
import { renderNotificationEmpty } from "./src/areas/notification-empty.js";
import { renderMainArea } from "./src/areas/main-area.js";
import { renderMiddleArea } from "./src/areas/middle-area.js";
import { renderContentAreaShell } from "./src/areas/content-area-shell.js";
import { renderPageContent } from "./src/areas/page-content.js";

(() => {
  "use strict";

  /*
   * 3B TECH HUB
   * Application structure and content below are transcribed from the current
   * Notion Registry, Page & Layout, Header & Footer, and Content Area records.
   * Keep configuration in source code; do not add JSON configuration files.
   */

  // Page & Layout: each row is one main page with its allowed child layouts
  // and its default child layout. Relation values are represented by Registry
  // identities, not by a second independent page list.
  // Header & Footer: five logical slots. Slot 2 spans positions 2–4.
  // Empty positions remain present; components never auto-flow into other slots.
  const headerSlots = [
    { slot: 1, span: 1, component: "brand-logo-display", as: "Logo" },
    { slot: 2, span: 3, component: "brand-title-display", as: "Text" },
    { slot: 5, span: 1, component: "notification-component", as: "Icon" }
  ].filter(item => registry.has(item.component));

  const footerSlots = [
    { slot: 1, span: 1, component: "home-page", as: "Icon" },
    { slot: 3, span: 1, component: "account-page", as: "Icon" },
    { slot: 5, span: 1, component: "navigation-component", as: "Icon" }
  ].filter(item => registry.has(item.component));

  function renderFixedSlotGrid(slots, renderer) {
    return renderFixedSlotGridModule(slots, renderer);
  }

  // The application is the composition root: modules are independent and
  // become children only through declared relations.
  const renderModule = Object.freeze({
    "brand-logo-display": ({uploadedLogoUrl} = {}) => renderBrandLogoDisplay(uploadedLogoUrl),
    "brand-title-display": () => renderBrandTitleDisplay(),
    "notification-component": () => renderNotificationIcon(),
    "navigation-component": () => renderNavigationIcon(),
    "user-avatar": ({src,initials,escapeHtml}) => renderUserAvatar(src,initials,escapeHtml),
    "name-display": ({value,escapeHtml}) => renderNameDisplay(value,escapeHtml),
    "role-display": ({value,escapeHtml}) => renderRoleDisplay(value,escapeHtml),
    "email-display": ({value,escapeHtml}) => renderEmailDisplay(value,escapeHtml),
    "sign-out-button": () => renderSignOutButton(),
    "email-input": ({escapeHtml}) => renderEmailInput(escapeHtml),
    "password-input": ({formId,escapeHtml}) => renderPasswordInput(formId,escapeHtml),
    "name-input": ({escapeHtml}) => renderNameInput(escapeHtml),
    "sign-in-button": ({formId,layoutHref}) => renderSignInButton(formId,layoutHref),
    "sign-up-button": ({formId,layoutHref}) => renderSignUpButton(formId,layoutHref),
    "form-actions": ({formId,layoutHref}) => renderFormActions({formId,layoutHref,renderModule}),
    "home-icon": () => renderHomeIcon(),
    "account-icon": () => renderAccountIcon(),
    "sign-in-form": props => renderSignInForm(props),
    "sign-up-form": props => renderSignUpForm(props),
    "navigation-links-section": props => renderNavigationLinksSection(props),
    "navigation-preferences-section": props => renderNavigationPreferencesSection(props),
    "notification-empty": () => renderNotificationEmpty(),
    "navigation-panel": props => renderNavigationPanelModule(props),
    "notification-panel": props => renderNotificationPanelModule(props),
    "main-area": props => renderMainArea({...props,renderModule}),
    "header-area": () => renderHeader(),
    "middle-area": props => renderMiddleArea({...props,renderModule}),
    "footer-area": props => renderFooter(props.active),
    "document-title-area": props => '<section class="document-title-area" aria-label="Document Title Area">' + renderDocumentTitleDisplay(props.active.layout) + '</section>',
    "layout-pill-button": props => renderLayoutPillButton(props.active),
    "content-area": props => renderContentAreaShell({renderModule}),
    "page-content": () => renderPageContent()
  });

  // Layout Permission: permissions are copied from the current Notion records.
  // Content Area: assignments are copied from the current Notion database.
  // Explicit form component membership from the 3B TECH HUB specification.
  const app = document.getElementById("app");
  let currentSession = null;
  let authMessage = "";

  function currentRole() {
    if (!currentSession?.user) return "Visitor";
    const role = currentSession.user.app_metadata?.role;
    return ["Owner", "Admin", "Member", "Visitor"].includes(role) ? role : "Member";
  }

  const router = createRouter({ pageLayout, layoutPermissions, getCurrentRole: currentRole });
  const { pageById, pageByRoute, routeFor, pageLabel, layoutLabel, getLocation, canAccessLayout, getActivePageAndLayout, pageHref, layoutHref } = router;

  function renderHeader() {
    return renderHeaderModule({ registry, pageLayout, layoutPermissions, contentByLayout, formComponents, headerSlots, footerSlots, pageById, pageHref, pageLabel, layoutLabel, escapeHtml, getActivePageAndLayout, canAccessLayout, getSelectedColorMode, getEffectiveColorMode, currentSession, authMessage, renderFixedSlotGrid, renderModule });
  }


  function renderFooter(activePage) {
    return renderFooterModule(activePage, { registry, pageLayout, layoutPermissions, contentByLayout, formComponents, headerSlots, footerSlots, pageById, pageHref, pageLabel, layoutLabel, escapeHtml, getActivePageAndLayout, canAccessLayout, getSelectedColorMode, getEffectiveColorMode, currentSession, authMessage, renderFixedSlotGrid, renderModule });
  }


  function renderPageTitleCard() {
    return renderPageTitleCardModule({ registry, pageLayout, layoutPermissions, contentByLayout, formComponents, headerSlots, footerSlots, pageById, pageHref, pageLabel, layoutLabel, escapeHtml, getActivePageAndLayout, canAccessLayout, getSelectedColorMode, getEffectiveColorMode, currentSession, authMessage, renderFixedSlotGrid });
  }



  function renderForm(component, parentId) {
    return renderFormModule(component, parentId, { registry, pageLayout, layoutPermissions, contentByLayout, formComponents, headerSlots, footerSlots, pageById, pageHref, layoutHref, pageLabel, layoutLabel, escapeHtml, getActivePageAndLayout, canAccessLayout, getSelectedColorMode, getEffectiveColorMode, currentSession, authMessage, renderFixedSlotGrid, renderModule });
  }


  function renderUserProfile() {
    return renderUserProfileModule({ registry, pageLayout, layoutPermissions, contentByLayout, formComponents, headerSlots, footerSlots, pageById, pageHref, pageLabel, layoutLabel, escapeHtml, getActivePageAndLayout, canAccessLayout, getSelectedColorMode, currentSession, authMessage, renderFixedSlotGrid, renderModule });
  }

  function renderDocumentTitleDisplay(layout) {
    return renderDocumentTitleDisplayModule(layout, { registry, pageLayout, layoutPermissions, contentByLayout, formComponents, headerSlots, footerSlots, pageById, pageHref, pageLabel, layoutLabel, escapeHtml, getActivePageAndLayout, canAccessLayout, getSelectedColorMode, currentSession, authMessage, renderFixedSlotGrid });
  }

  function renderLayoutPillButton(active) {
    return renderLayoutPillButtonModule(active, { registry, pageLayout, layoutPermissions, contentByLayout, formComponents, headerSlots, footerSlots, pageById, pageHref, pageLabel, layoutLabel, escapeHtml, getActivePageAndLayout, canAccessLayout, getSelectedColorMode, currentSession, authMessage, renderFixedSlotGrid });
  }

  function renderComponent(component, parentId) {
    if (!registry.has(component) || !hasRelation(parentId, component)) return "";
    switch (component) {
      case "page-title-card": return renderPageTitleCard();
      case "brand-intro-display": return renderBrandIntroDisplay();
      case "sign-in-form":
      case "sign-up-form": return renderForm(component, parentId);
      case "user-profile-display": return renderUserProfile();
      default: return registry.has(component) ? `<div class="registry-component" data-registry-component="${escapeHtml(component)}" aria-label="${escapeHtml(component)}"></div>` : "";
    }
  }

  const colorMode = createColorModeManager();
  const { getSelectedColorMode, getEffectiveColorMode, applyColorMode } = colorMode;
  applyColorMode(getSelectedColorMode());

  function renderNavigationPanel() {
    return renderChild("navigation-component", "navigation-panel", renderModule, { registry, pageLayout, layoutPermissions, contentByLayout, formComponents, headerSlots, footerSlots, pageById, pageHref, pageLabel, layoutLabel, escapeHtml, getActivePageAndLayout, canAccessLayout, getSelectedColorMode, getEffectiveColorMode, currentSession, authMessage, renderFixedSlotGrid, renderModule });
  }

  function renderNotificationPanel() {
    return renderChild("notification-component", "notification-panel", renderModule, {renderModule});
  }

  function getAuthClient() { return window.supabaseClient || null; }
  const authActions = createAuthActions({
    getAuthClient, getSession: () => currentSession,
    setSession: value => { currentSession = value; },
    setAuthMessage: value => { authMessage = value; },
    render
  });
  const { handleAuthSubmit, handleSignOut, setFormMessage } = authActions;

  const floatingPanelController = createFloatingPanelController();
  const { closeFloatingPanels } = floatingPanelController;
  const bindInteractions = createInteractionBinder({
    app, getActivePageAndLayout, layoutHref, canAccessLayout, render,
    getSelectedColorMode, getEffectiveColorMode, applyColorMode, renderNotificationPanel,
    renderNavigationPanel, handleAuthSubmit, handleSignOut, floatingPanelController
  });


  const pageTemplateFiles = Object.freeze({
    "home-page": "home.html",
    "account-page": "account.html",
    "content-page": "content.html",
    "media-page": "media.html",
    "preference-page": "preference.html",
    "customization-page": "customization.html",
    "administration-page": "administration.html",
    "settings-page": "settings.html",
    "root-shell-entry": "root.html"
  });
  const pageTemplateCache = new Map();
  let renderSequence = 0;

  async function loadPageTemplate(pageId) {
    if (!pageTemplateFiles[pageId]) throw new Error("No HTML template is registered for " + pageId);
    if (!pageTemplateCache.has(pageId)) {
      const url = new URL("./pages/" + pageTemplateFiles[pageId], import.meta.url);
      pageTemplateCache.set(pageId, fetch(url).then(response => {
        if (!response.ok) throw new Error("Unable to load page template: " + pageId);
        return response.text();
      }));
    }
    return pageTemplateCache.get(pageId);
  }

  function render() {
    const active = getActivePageAndLayout();
    const components = contentByLayout[active.layout] || [];
    const documentTitle = layoutLabel(active.layout);
    const currentRender = ++renderSequence;

    app.innerHTML = `<div class="app-shell">${renderRelation("app-shell","main-area",renderModule,{active})}</div>`;

    document.title = documentTitle + " | 3B TECH HUB";

    loadPageTemplate(active.page.page).then(template => {
      if (currentRender !== renderSequence) return;
      const contentArea = app.querySelector(".content-area");
      if (!contentArea) return;
      contentArea.innerHTML = template;
      const componentTarget = contentArea.querySelector("[data-page-components]");
      if (componentTarget) {
        componentTarget.innerHTML = renderContentAreaModule(components, component => renderComponent(component, active.layout));
      }
      bindInteractions();
      document.documentElement.classList.add("app-ready");
    }).catch(error => {
      if (currentRender !== renderSequence) return;
      const contentArea = app.querySelector(".content-area");
      if (contentArea) {
        // Keep the routed page usable if its optional HTML wrapper cannot be
        // fetched (for example, during a stale Pages/CDN deployment).
        contentArea.innerHTML = `<section class="page-template page-template--${escapeHtml(active.page.page.replace(/-page$/, "").replace(/[^a-z0-9-]/gi, ""))}" data-page-template="${escapeHtml(active.page.page)}" aria-label="${escapeHtml(pageLabel(active.page.page))} Page"><div class="page-template-content" data-page-components></div></section>`;
        const componentTarget = contentArea.querySelector("[data-page-components]");
        if (componentTarget) {
          componentTarget.innerHTML = renderContentAreaModule(components, renderComponent);
        }
      }
      console.error("Page HTML template fetch failed; rendered the page from its registered components.", error);
      bindInteractions();
      document.documentElement.classList.add("app-ready");
    });
  }

  const initializeAuth = createSessionInitializer({
    getAuthClient, getSession: () => currentSession,
    setSession: value => { currentSession = value; },
    setAuthMessage: value => { authMessage = value; },
    getActivePageAndLayout, render
  });

  document.addEventListener("click", event => {
    const insideOpenPanel = event.target.closest("#navigation-panel, #notification-panel");
    const insidePanelTrigger = event.target.closest("#navigation-toggle, #notification-toggle");
    if (!insideOpenPanel && !insidePanelTrigger) closeFloatingPanels(false);
  });
  document.addEventListener("keydown", event => {
    if (event.key === "Escape") closeFloatingPanels(true);
  });
  window.addEventListener("resize", () => closeFloatingPanels(false));
  window.matchMedia?.("(prefers-color-scheme: dark)")?.addEventListener?.("change", () => {
    if (getSelectedColorMode() === "system") applyColorMode("system");
  });

  window.addEventListener("hashchange", () => {
    closeFloatingPanels(false);
    render();
  });
  if (!location.hash) history.replaceState(null, "", location.pathname + location.search + "#/");
  // Render the route immediately. Authentication is an enhancement to the
  // application state, not a prerequisite for displaying the page shell.
  // The session initializer will render again when the verified auth state changes.
  render();
  initializeAuth();
})();