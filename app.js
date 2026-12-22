import { createRouter } from "./src/core/router.js";
import { escapeHtml } from "./src/core/html.js";
import { createColorModeManager } from "./src/features/theme/color-mode.js";
import { createAuthActions } from "./src/features/auth/auth-actions.js";
import { createSessionInitializer } from "./src/features/auth/session.js";
import { setupScrollInteractions } from "./src/features/interactions/scroll-controller.js";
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
  const pageById = new Map(pageLayout.map(record => [record.page, record]));
  const pageByRoute = new Map(pageLayout.map(record => [routeFor(record.page), record]));
  let currentSession = null;
  let authMessage = "";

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
    getAuthMessage: () => authMessage,
    render
  });
  const { handleAuthSubmit, handleSignOut, setFormMessage } = authActions;

  function bindInteractions() {
    const toggle = document.getElementById("navigation-toggle");
    const panel = document.getElementById("navigation-panel");
    const notificationToggle = document.getElementById("notification-toggle");
    const notificationPanel = document.getElementById("notification-panel");

    const positionFloatingPanel = (target, trigger, direction) => {
      if (!target || !trigger) return;
      const viewportPadding = 8;
      const triggerGap = 10;
      const viewportWidth = document.documentElement.clientWidth;
      const viewportHeight = window.visualViewport?.height || window.innerHeight;
      const triggerRect = trigger.getBoundingClientRect();

      // Portal the panel to body so Header/Footer backdrop-filter and
      // stacking contexts cannot place it underneath the scrolling content.
      if (target.parentElement !== document.body) document.body.appendChild(target);
      target.style.position = "fixed";
      target.style.zIndex = "2147483000";
      target.style.inset = "auto";
      target.style.maxWidth = Math.max(0, viewportWidth - viewportPadding * 2) + "px";
      target.style.maxHeight = Math.max(0, viewportHeight - viewportPadding * 2) + "px";
      target.style.overflowY = "auto";

      const panelRect = target.getBoundingClientRect();
      const panelWidth = Math.min(panelRect.width, viewportWidth - viewportPadding * 2);
      const centeredLeft = triggerRect.left + triggerRect.width / 2 - panelWidth / 2;
      const left = Math.max(viewportPadding, Math.min(centeredLeft, viewportWidth - panelWidth - viewportPadding));
      target.style.left = left + "px";

      const roomBelow = viewportHeight - triggerRect.bottom - triggerGap - viewportPadding;
      const roomAbove = triggerRect.top - triggerGap - viewportPadding;
      const openBelow = direction === "below"
        ? roomBelow >= Math.min(panelRect.height, 180) || roomBelow >= roomAbove
        : roomAbove < Math.min(panelRect.height, 180) && roomBelow > roomAbove;
      const availableHeight = Math.max(96, openBelow ? roomBelow : roomAbove);
      target.style.maxHeight = availableHeight + "px";
      if (openBelow) {
        target.style.top = Math.min(viewportHeight - availableHeight - viewportPadding, triggerRect.bottom + triggerGap) + "px";
      } else {
        target.style.bottom = Math.max(viewportHeight - triggerRect.top + triggerGap, viewportPadding) + "px";
      }

      const tail = Math.max(12, Math.min(panelWidth - 12, triggerRect.left + triggerRect.width / 2 - left));
      target.style.setProperty("--tail-offset", tail + "px");
    };

    const restoreFloatingPanel = (target, trigger) => {
      if (!target || !trigger) return;
      target.hidden = true;
      target.style.cssText = "";
      const anchor = trigger.closest(".floating-anchor");
      if (anchor && target.parentElement !== anchor) anchor.appendChild(target);
    };

    notificationToggle?.setAttribute("aria-controls", "notification-panel");
    toggle?.setAttribute("aria-controls", "navigation-panel");

    const activateFloatingArea = (anchor) => {
      const header = document.querySelector(".header-area");
      const footer = document.querySelector(".footer-area");
      const parent = anchor?.closest(".header-area, .footer-area");
      if (!parent) return;
      if (header) header.style.zIndex = parent === header ? "100" : "30";
      if (footer) footer.style.zIndex = parent === footer ? "100" : "30";
      document.querySelectorAll(".floating-anchor").forEach(item => {
        item.style.zIndex = item === anchor ? "1000" : "60";
      });
    };

    notificationToggle?.addEventListener("click", () => {
      const open = notificationToggle.getAttribute("aria-expanded") === "true";
      if (!open) {
        activateFloatingArea(notificationToggle.closest(".floating-anchor"));
        if (toggle && panel) {
          toggle.setAttribute("aria-expanded", "false");
          panel.hidden = true;
          panel.innerHTML = "";
        }
      }
      notificationToggle.setAttribute("aria-expanded", String(!open));
      notificationPanel.hidden = open;
      notificationPanel.innerHTML = open ? "" : renderNotificationPanel();
      if (!open) positionFloatingPanel(notificationPanel, notificationToggle, "below");
      else restoreFloatingPanel(notificationPanel, notificationToggle);
    });
    toggle?.addEventListener("click", () => {
      const open = toggle.getAttribute("aria-expanded") === "true";
      if (!open) {
        activateFloatingArea(toggle.closest(".floating-anchor"));
        if (notificationToggle && notificationPanel) {
          notificationToggle.setAttribute("aria-expanded", "false");
          notificationPanel.hidden = true;
          notificationPanel.innerHTML = "";
        }
      }
      toggle.setAttribute("aria-expanded", String(!open));
      panel.hidden = open;
      panel.innerHTML = open ? "" : renderNavigationPanel();
      if (!open) positionFloatingPanel(panel, toggle, "above");
      else restoreFloatingPanel(panel, toggle);
    });

    panel?.addEventListener("pointerdown", () => activateFloatingArea(toggle?.closest(".floating-anchor")));
    notificationPanel?.addEventListener("pointerdown", () => activateFloatingArea(notificationToggle?.closest(".floating-anchor")));

    panel?.addEventListener("click", event => {
      if (event.target?.id !== "color-mode-toggle") return;
      const modes = ["system", "light", "dark"];
      const next = modes[(modes.indexOf(getSelectedColorMode()) + 1) % modes.length];
      applyColorMode(next);
      event.target.textContent = "Color: " + next.charAt(0).toUpperCase() + next.slice(1);
      event.target.setAttribute("aria-label", "Color mode: " + next + ". Activate to change mode");
    });

    ["sign-in-form", "sign-up-form"].forEach(id => {
      document.getElementById(id)?.addEventListener("submit", handleAuthSubmit);
    });

    app.addEventListener("keydown", event => {
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      const group = event.target.closest(".layout-pill-group");
      if (!group) return;
      const buttons = Array.from(group.querySelectorAll(".layout-pill-item"));
      const currentIndex = buttons.indexOf(document.activeElement);
      if (currentIndex < 0 || buttons.length < 2) return;
      event.preventDefault();
      const direction = event.key === "ArrowRight" ? 1 : -1;
      const next = buttons[(currentIndex + direction + buttons.length) % buttons.length];
      next.focus();
      next.scrollIntoView({ block: "nearest", inline: "nearest" });
    });

    app.addEventListener("click", event => {
      const layoutButton = event.target.closest("[data-layout]");
      if (layoutButton && !layoutButton.disabled) {
        const active = getActivePageAndLayout();
        const layout = layoutButton.getAttribute("data-layout");
        if (layout && active.page.children.includes(layout) && canAccessLayout(layout)) {
          location.hash = layoutHref(active.page.page, layout);
        }
        return;
      }
      const routeButton = event.target.closest("[data-route]");
      if (routeButton && !routeButton.disabled) {
        const route = routeButton.getAttribute("data-route");
        if (route) location.hash = route;
      }
    });

    setupScrollInteractions();
  }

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
})()  const router = createRouter({ pageLayout, layoutPermissions, getCurrentRole: currentRole });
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

  function getSelectedColorMode() {
    try {
      const saved = localStorage.getItem("3btechhub-color-mode");
      return ["system", "light", "dark"].includes(saved) ? saved : "system";
    } catch (_) { return "system"; }
  }

  function getEffectiveColorMode() {
    const selected = getSelectedColorMode();
    if (selected === "light" || selected === "dark") return selected;
    return window.matchMedia?.("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }

  function applyColorMode(mode) {
    const selected = ["system", "light", "dark"].includes(mode) ? mode : "system";
    try { localStorage.setItem("3btechhub-color-mode", selected); } catch (_) {}
    if (selected === "system") delete document.documentElement.dataset.theme;
    else document.documentElement.dataset.theme = selected;
    const themeColor = document.querySelector('meta[name="theme-color"]');
    if (themeColor) themeColor.content = getEffectiveColorMode() === "dark" ? "#000000" : "#ffffff";
  }

  applyColorMode(getSelectedColorMode());

  function renderNavigationPanel() {
    return renderNavigationPanelModule({ registry, pageLayout, layoutPermissions, contentByLayout, formComponents, headerSlots, footerSlots, pageById, pageHref, pageLabel, layoutLabel, escapeHtml, getActivePageAndLayout, canAccessLayout, getSelectedColorMode, currentSession, authMessage, renderFixedSlotGrid });
  }

  function renderNotificationPanel() {
    return renderNotificationPanelModule();
  }

  function setFormMessage(formId, message) {
    const target = document.getElementById(formId + "-message");
    if (target) target.textContent = message || "";
  }

  function getAuthClient() {
    return window.supabaseClient || null;
  }

  async function handleAuthSubmit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const client = getAuthClient();
    if (!client?.auth) {
      setFormMessage(form.id, "Authentication is not connected. Configure the Supabase client before using account actions.");
      return;
    }

    if (!form.reportValidity()) return;
    const values = Object.fromEntries(new FormData(form).entries());
    const submitButton = form.querySelector('button[type="submit"]');
    if (submitButton) { submitButton.disabled = true; submitButton.setAttribute("aria-busy", "true"); }
    setFormMessage(form.id, "Please wait…");
    try {
      if (form.id === "sign-in-form") {
        const { error } = await client.auth.signInWithPassword({
          email: values.email,
          password: values.password
        });
        if (error) throw error;
        authMessage = "";
        location.hash = "#/account";
      } else {
        const { data, error } = await client.auth.signUp({
          email: values.email,
          password: values.password,
          options: { data: { full_name: values.name } }
        });
        if (error) throw error;
        if (data?.session) {
          currentSession = data.session;
          authMessage = "";
          location.hash = "#/account";
        } else {
          setFormMessage(form.id, "Registration submitted. Check your email and complete verification before signing in.");
          form.reset();
        }
      }
    } catch (error) {
      setFormMessage(form.id, error.message || "Authentication failed.");
    } finally {
      if (submitButton) { submitButton.disabled = false; submitButton.removeAttribute("aria-busy"); }
    }
  }

  async function handleSignOut() {
    const client = getAuthClient();
    const message = document.getElementById("profile-message");
    if (!client?.auth) {
      if (message) message.textContent = "Authentication is not connected.";
      return;
    }
    const button = document.getElementById("sign-out-button");
    if (button) { button.disabled = true; button.setAttribute("aria-busy", "true"); }
    try {
      const { error } = await client.auth.signOut();
      if (error) throw error;
      currentSession = null;
      location.hash = "#/account?layout=sign-in-layout";
      render();
    } catch (error) {
      if (message) message.textContent = error.message || "Unable to sign out. Try again.";
      if (button) { button.disabled = false; button.removeAttribute("aria-busy"); }
    }
  }

  function bindInteractions() {
    const toggle = document.getElementById("navigation-toggle");
    const panel = document.getElementById("navigation-panel");
    const notificationToggle = document.getElementById("notification-toggle");
    const notificationPanel = document.getElementById("notification-panel");

    const positionFloatingPanel = (target, trigger, direction) => {
      if (!target || !trigger) return;
      const viewportPadding = 8;
      const triggerGap = 10;
      const viewportWidth = document.documentElement.clientWidth;
      const viewportHeight = window.visualViewport?.height || window.innerHeight;
      const triggerRect = trigger.getBoundingClientRect();

      // Portal the panel to body so Header/Footer backdrop-filter and
      // stacking contexts cannot place it underneath the scrolling content.
      if (target.parentElement !== document.body) document.body.appendChild(target);
      target.style.position = "fixed";
      target.style.zIndex = "2147483000";
      target.style.inset = "auto";
      target.style.maxWidth = Math.max(0, viewportWidth - viewportPadding * 2) + "px";
      target.style.maxHeight = Math.max(0, viewportHeight - viewportPadding * 2) + "px";
      target.style.overflowY = "auto";

      const panelRect = target.getBoundingClientRect();
      const panelWidth = Math.min(panelRect.width, viewportWidth - viewportPadding * 2);
      const centeredLeft = triggerRect.left + triggerRect.width / 2 - panelWidth / 2;
      const left = Math.max(viewportPadding, Math.min(centeredLeft, viewportWidth - panelWidth - viewportPadding));
      target.style.left = left + "px";

      const roomBelow = viewportHeight - triggerRect.bottom - triggerGap - viewportPadding;
      const roomAbove = triggerRect.top - triggerGap - viewportPadding;
      const openBelow = direction === "below"
        ? roomBelow >= Math.min(panelRect.height, 180) || roomBelow >= roomAbove
        : roomAbove < Math.min(panelRect.height, 180) && roomBelow > roomAbove;
      const availableHeight = Math.max(96, openBelow ? roomBelow : roomAbove);
      target.style.maxHeight = availableHeight + "px";
      if (openBelow) {
        target.style.top = Math.min(viewportHeight - availableHeight - viewportPadding, triggerRect.bottom + triggerGap) + "px";
      } else {
        target.style.bottom = Math.max(viewportHeight - triggerRect.top + triggerGap, viewportPadding) + "px";
      }

      const tail = Math.max(12, Math.min(panelWidth - 12, triggerRect.left + triggerRect.width / 2 - left));
      target.style.setProperty("--tail-offset", tail + "px");
    };

    const restoreFloatingPanel = (target, trigger) => {
      if (!target || !trigger) return;
      target.hidden = true;
      target.style.cssText = "";
      const anchor = trigger.closest(".floating-anchor");
      if (anchor && target.parentElement !== anchor) anchor.appendChild(target);
    };

    notificationToggle?.setAttribute("aria-controls", "notification-panel");
    toggle?.setAttribute("aria-controls", "navigation-panel");

    const activateFloatingArea = (anchor) => {
      const header = document.querySelector(".header-area");
      const footer = document.querySelector(".footer-area");
      const parent = anchor?.closest(".header-area, .footer-area");
      if (!parent) return;
      if (header) header.style.zIndex = parent === header ? "100" : "30";
      if (footer) footer.style.zIndex = parent === footer ? "100" : "30";
      document.querySelectorAll(".floating-anchor").forEach(item => {
        item.style.zIndex = item === anchor ? "1000" : "60";
      });
    };

    notificationToggle?.addEventListener("click", () => {
      const open = notificationToggle.getAttribute("aria-expanded") === "true";
      if (!open) {
        activateFloatingArea(notificationToggle.closest(".floating-anchor"));
        if (toggle && panel) {
          toggle.setAttribute("aria-expanded", "false");
          panel.hidden = true;
          panel.innerHTML = "";
        }
      }
      notificationToggle.setAttribute("aria-expanded", String(!open));
      notificationPanel.hidden = open;
      notificationPanel.innerHTML = open ? "" : renderNotificationPanel();
      if (!open) positionFloatingPanel(notificationPanel, notificationToggle, "below");
      else restoreFloatingPanel(notificationPanel, notificationToggle);
    });
    toggle?.addEventListener("click", () => {
      const open = toggle.getAttribute("aria-expanded") === "true";
      if (!open) {
        activateFloatingArea(toggle.closest(".floating-anchor"));
        if (notificationToggle && notificationPanel) {
          notificationToggle.setAttribute("aria-expanded", "false");
          notificationPanel.hidden = true;
          notificationPanel.innerHTML = "";
        }
      }
      toggle.setAttribute("aria-expanded", String(!open));
      panel.hidden = open;
      panel.innerHTML = open ? "" : renderNavigationPanel();
      if (!open) positionFloatingPanel(panel, toggle, "above");
      else restoreFloatingPanel(panel, toggle);
    });

    panel?.addEventListener("pointerdown", () => activateFloatingArea(toggle?.closest(".floating-anchor")));
    notificationPanel?.addEventListener("pointerdown", () => activateFloatingArea(notificationToggle?.closest(".floating-anchor")));

    panel?.addEventListener("click", event => {
      if (event.target?.id !== "color-mode-toggle") return;
      const modes = ["system", "light", "dark"];
      const next = modes[(modes.indexOf(getSelectedColorMode()) + 1) % modes.length];
      applyColorMode(next);
      event.target.textContent = "Color: " + next.charAt(0).toUpperCase() + next.slice(1);
      event.target.setAttribute("aria-label", "Color mode: " + next + ". Activate to change mode");
    });

    ["sign-in-form", "sign-up-form"].forEach(id => {
      document.getElementById(id)?.addEventListener("submit", handleAuthSubmit);
    });

    app.addEventListener("keydown", event => {
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      const group = event.target.closest(".layout-pill-group");
      if (!group) return;
      const buttons = Array.from(group.querySelectorAll(".layout-pill-item"));
      const currentIndex = buttons.indexOf(document.activeElement);
      if (currentIndex < 0 || buttons.length < 2) return;
      event.preventDefault();
      const direction = event.key === "ArrowRight" ? 1 : -1;
      const next = buttons[(currentIndex + direction + buttons.length) % buttons.length];
      next.focus();
      next.scrollIntoView({ block: "nearest", inline: "nearest" });
    });

    app.addEventListener("click", event => {
      const layoutButton = event.target.closest("[data-layout]");
      if (layoutButton && !layoutButton.disabled) {
        const active = getActivePageAndLayout();
        const layout = layoutButton.getAttribute("data-layout");
        if (layout && active.page.children.includes(layout) && canAccessLayout(layout)) {
          location.hash = layoutHref(active.page.page, layout);
        }
        return;
      }
      const routeButton = event.target.closest("[data-route]");
      if (routeButton && !routeButton.disabled) {
        const route = routeButton.getAttribute("data-route");
        if (route) location.hash = route;
      }
    });

    setupScrollInteractions();
  }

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

  async function initializeAuth() {
    const client = getAuthClient();
    if (!client?.auth) {
      authMessage = window.supabaseClientError || "Supabase authentication is not available.";
      render();
      return;
    }
    try {
      const { data, error } = await client.auth.getSession();
      if (error) throw error;
      currentSession = data.session;
      if (currentSession) {
        const verified = await client.auth.getUser();
        if (!verified.error && verified.data?.user) currentSession = { ...currentSession, user: verified.data.user };
      }
      client.auth.onAuthStateChange((_event, session) => {
        // Token refreshes must not replace the application DOM. Re-render only
        // when the authenticated identity or effective role actually changes.
        const accessKey = value => value?.user
          ? value.user.id + ":" + (value.user.app_metadata?.role || "Member")
          : null;
        const previousAccess = accessKey(currentSession);
        const nextAccess = accessKey(session);
        currentSession = session;
        if (previousAccess === nextAccess) return;

        const active = getActivePageAndLayout();
        if (active.layout === "profile-layout" && !currentSession) {
          location.hash = "#/account?layout=sign-in-layout";
          return;
        }
        render();
      });
      if (getActivePageAndLayout().layout === "profile-layout" && !currentSession) {
        location.hash = "#/account?layout=sign-in-layout";
      } else {
        render();
      }
    } catch (error) {
      authMessage = error.message || "Unable to connect to Supabase Auth.";
      render();
    }
  }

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