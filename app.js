import { createRouter } from "./src/core/router.js";
import { escapeHtml } from "./src/core/html.js";
import { createColorModeManager } from "./src/features/theme/color-mode.js";
import { createAuthActions } from "./src/features/auth/auth-actions.js";
import { createSessionInitializer } from "./src/features/auth/session.js";
import { createInteractionBinder } from "./src/features/interactions/interaction-binder.js";
import { registry } from "./src/registry.js";
import { pageLayout } from "./src/pages/index.js";
import { layoutPermissions } from "./src/layouts/index.js";
import { contentByLayout, formComponents } from "./src/components/assignments.js";
import { renderFixedSlotGrid as renderFixedSlotGridModule, renderHeader as renderHeaderModule, renderFooter as renderFooterModule, renderDocumentTitleDisplay as renderDocumentTitleDisplayModule, renderLayoutPillButton as renderLayoutPillButtonModule, renderContentArea as renderContentAreaModule, renderNavigationPanel as renderNavigationPanelModule, renderNotificationPanel as renderNotificationPanelModule } from "./src/areas/index.js";
import { renderPageTitleCard as renderPageTitleCardModule, renderBrandIntroDisplay, renderForm as renderFormModule, renderUserProfile as renderUserProfileModule } from "./src/components/index.js";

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
  // Header & Footer: fixed 10-slot grids. Slot 2 spans positions 2–4.
  // Empty positions remain present; components never auto-flow into other slots.
  const headerSlots = [
    { slot: 1, span: 1, component: "brand-logo-display", as: "Normal" },
    { slot: 2, span: 3, component: "brand-title-display", as: "Normal" },
    { slot: 5, span: 1, component: "notification-icon", as: "Clickable Icon" }
  ].filter(item => registry.has(item.component));

  const footerSlots = [
    { slot: 1, span: 1, component: "home-page", as: "Clickable Icon" },
    { slot: 3, span: 1, component: "account-page", as: "Clickable Icon" },
    { slot: 5, span: 1, component: "navigation-icon", as: "Clickable Icon" }
  ].filter(item => registry.has(item.component));

  function renderFixedSlotGrid(slots, renderer) {
    return renderFixedSlotGridModule(slots, renderer);
  }

  // Layout Permission: permissions are copied from the current Notion records.
  // Content Area: only the five assignments currently present in Notion.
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
    return renderHeaderModule({ registry, pageLayout, layoutPermissions, contentByLayout, formComponents, headerSlots, footerSlots, pageById, pageHref, pageLabel, layoutLabel, escapeHtml, getActivePageAndLayout, canAccessLayout, getSelectedColorMode, currentSession, authMessage, renderFixedSlotGrid });
  }


  function renderFooter(activePage) {
    return renderFooterModule(activePage, { registry, pageLayout, layoutPermissions, contentByLayout, formComponents, headerSlots, footerSlots, pageById, pageHref, pageLabel, layoutLabel, escapeHtml, getActivePageAndLayout, canAccessLayout, getSelectedColorMode, currentSession, authMessage, renderFixedSlotGrid });
  }


  function renderPageTitleCard() {
    return renderPageTitleCardModule({ registry, pageLayout, layoutPermissions, contentByLayout, formComponents, headerSlots, footerSlots, pageById, pageHref, pageLabel, layoutLabel, escapeHtml, getActivePageAndLayout, canAccessLayout, getSelectedColorMode, currentSession, authMessage, renderFixedSlotGrid });
  }



  function renderForm(component) {
    return renderFormModule(component, { registry, pageLayout, layoutPermissions, contentByLayout, formComponents, headerSlots, footerSlots, pageById, pageHref, pageLabel, layoutLabel, escapeHtml, getActivePageAndLayout, canAccessLayout, getSelectedColorMode, currentSession, authMessage, renderFixedSlotGrid });
  }


  function renderUserProfile() {
    return renderUserProfileModule({ registry, pageLayout, layoutPermissions, contentByLayout, formComponents, headerSlots, footerSlots, pageById, pageHref, pageLabel, layoutLabel, escapeHtml, getActivePageAndLayout, canAccessLayout, getSelectedColorMode, currentSession, authMessage, renderFixedSlotGrid });
  }

  function renderDocumentTitleDisplay(layout) {
    return renderDocumentTitleDisplayModule(layout, { registry, pageLayout, layoutPermissions, contentByLayout, formComponents, headerSlots, footerSlots, pageById, pageHref, pageLabel, layoutLabel, escapeHtml, getActivePageAndLayout, canAccessLayout, getSelectedColorMode, currentSession, authMessage, renderFixedSlotGrid });
  }

  function renderLayoutPillButton(active) {
    return renderLayoutPillButtonModule(active, { registry, pageLayout, layoutPermissions, contentByLayout, formComponents, headerSlots, footerSlots, pageById, pageHref, pageLabel, layoutLabel, escapeHtml, getActivePageAndLayout, canAccessLayout, getSelectedColorMode, currentSession, authMessage, renderFixedSlotGrid });
  }

  function renderComponent(component) {
    if (!registry.has(component)) return "";
    switch (component) {
      case "page-title-card": return renderPageTitleCard();
      case "brand-intro-display": return renderBrandIntroDisplay();
      case "sign-in-form":
      case "sign-up-form": return renderForm(component);
      case "user-profile-display": return renderUserProfile();
      default: return "";
    }
  }

  const colorMode = createColorModeManager();
  const { getSelectedColorMode, getEffectiveColorMode, applyColorMode } = colorMode;
  applyColorMode(getSelectedColorMode());

  function renderNavigationPanel() {
    return renderNavigationPanelModule({ registry, pageLayout, layoutPermissions, contentByLayout, formComponents, headerSlots, footerSlots, pageById, pageHref, pageLabel, layoutLabel, escapeHtml, getActivePageAndLayout, canAccessLayout, getSelectedColorMode, currentSession, authMessage, renderFixedSlotGrid });
  }

  function renderNotificationPanel() {
    return renderNotificationPanelModule();
  }

  function getAuthClient() { return window.supabaseClient || null; }
  const authActions = createAuthActions({
    getAuthClient, getSession: () => currentSession,
    setSession: value => { currentSession = value; },
    setAuthMessage: value => { authMessage = value; },
    render
  });
  const { handleAuthSubmit, handleSignOut, setFormMessage } = authActions;

  const bindInteractions = createInteractionBinder({
    app, getActivePageAndLayout, layoutHref, canAccessLayout,
    getSelectedColorMode, applyColorMode, renderNotificationPanel,
    renderNavigationPanel, handleAuthSubmit, handleSignOut
  });


  function render() {
    const active = getActivePageAndLayout();
    const components = contentByLayout[active.layout] || [];
    const documentTitle = layoutLabel(active.layout);

    app.innerHTML = `<div class="app-shell">
      <main class="main-area">
        ${renderHeader()}
        <div class="middle-area" aria-label="Document and Content">
          <section class="document-title-area" aria-label="Document Title Area">
            ${renderDocumentTitleDisplay(active.layout)}
          </section>
          ${renderLayoutPillButton(active)}
          ${renderContentAreaModule(components, renderComponent)}
        </div>
        ${renderFooter(active)}
      </main>
    </div>`;

    bindInteractions();
    document.title = documentTitle + " | 3B TECH HUB";
    // Reveal the app only after its first complete, stable render.
    document.documentElement.classList.add("app-ready");
  }

  const initializeAuth = createSessionInitializer({
    getAuthClient, getSession: () => currentSession,
    setSession: value => { currentSession = value; },
    setAuthMessage: value => { authMessage = value; },
    getActivePageAndLayout, render
  });

  function closeFloatingPanels(returnFocus = false) {
    const nav = document.getElementById("navigation-panel");
    const navButton = document.getElementById("navigation-toggle");
    const notice = document.getElementById("notification-panel");
    const noticeButton = document.getElementById("notification-toggle");
    const header = document.querySelector(".header-area");
    const footer = document.querySelector(".footer-area");
    if (header) header.style.zIndex = "";
    if (footer) footer.style.zIndex = "";
    document.querySelectorAll(".floating-anchor").forEach(item => { item.style.zIndex = ""; });
    if (nav && !nav.hidden) {
      nav.hidden = true; nav.innerHTML = "";
      navButton?.setAttribute("aria-expanded", "false");
      if (navButton) restoreFloatingPanel(nav, navButton);
      if (returnFocus) navButton?.focus();
    }
    if (notice && !notice.hidden) {
      notice.hidden = true; notice.innerHTML = "";
      noticeButton?.setAttribute("aria-expanded", "false");
      if (noticeButton) restoreFloatingPanel(notice, noticeButton);
      if (returnFocus) noticeButton?.focus();
    }
  }

  document.addEventListener("click", event => {
    if (!event.target.closest(".floating-anchor, .navigation-panel, .notification-panel")) closeFloatingPanels(false);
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
  // Render only after the initial auth state is known. Avoid rendering a
  // visitor view first and replacing the entire application immediately after.
  initializeAuth();
})();