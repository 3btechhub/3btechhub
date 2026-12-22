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
  let middleResizeObserver = null;
  let middleResizeHandler = null;

  function routeFor(identity) {
    if (identity === "root-shell-entry") return "/";
    return "/" + identity.replace(/-page$/, "");
  }

  function pageLabel(identity) {
    if (identity === "root-shell-entry") return "Root";
    return identity.replace(/-page$/, "").split("-")
      .map(part => part.charAt(0).toUpperCase() + part.slice(1)).join(" ");
  }

  function layoutLabel(identity) {
    return identity.replace(/-layout$/, "").split("-")
      .map(part => part.charAt(0).toUpperCase() + part.slice(1)).join(" ");
  }

  function escapeHtml(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    }[character]));
  }

  function getLocation() {
    const raw = location.hash.replace(/^#/, "") || "/";
    const [path, query = ""] = raw.split("?");
    return { path: decodeURIComponent(path || "/"), params: new URLSearchParams(query) };
  }

  function currentRole() {
    if (!currentSession?.user) return "Visitor";
    const role = currentSession.user.app_metadata?.role;
    return ["Owner", "Admin", "Member", "Visitor"].includes(role) ? role : "Member";
  }

  function canAccessLayout(layout) {
    return (layoutPermissions[layout] || []).includes(currentRole());
  }

  function getActivePageAndLayout() {
    const locationState = getLocation();
    const page = pageByRoute.get(locationState.path) || pageById.get("root-shell-entry");
    const requestedLayout = locationState.params.get("layout");
    const layout = requestedLayout && page.children.includes(requestedLayout) && canAccessLayout(requestedLayout)
      ? requestedLayout
      : canAccessLayout(page.default)
        ? page.default
        : page.children.find(canAccessLayout) || "sign-in-layout";
    return { page, layout };
  }

  function pageHref(pageId) {
    const page = pageById.get(pageId);
    return page ? "#" + routeFor(pageId) : "#/";
  }

  function layoutHref(pageId, layoutId) {
    const page = pageById.get(pageId);
    if (!page || !page.children.includes(layoutId)) return pageHref(pageId);
    return "#" + routeFor(pageId) + "?layout=" + encodeURIComponent(layoutId);
  }

  function renderHeaderComponent(item) {
    switch (item.component) {
      case "brand-logo-display":
        return '<button class="brand-mark" type="button" data-route="#/" aria-label="3B TECH HUB">3B</button>';
      case "brand-title-display":
        return '<button class="brand-title" type="button" data-route="#/">3B TECH HUB</button>';
      case "notification-icon":
        return '<div class="floating-anchor notification-anchor"><button class="icon-button" type="button" id="notification-toggle" aria-label="Notifications" title="Notifications" aria-expanded="false"><svg class="slot-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9"></path><path d="M10 21h4"></path></svg></button><div id="notification-panel" class="notification-panel" hidden></div></div>';
      default:
        return "";
    }
  }

  function renderHeader() {
    return renderHeaderModule({ registry, pageLayout, layoutPermissions, contentByLayout, formComponents, headerSlots, footerSlots, pageById, pageHref, pageLabel, layoutLabel, escapeHtml, getActivePageAndLayout, canAccessLayout, getSelectedColorMode, currentSession, authMessage, renderFixedSlotGrid });
  }

  function renderFooterComponent(item, activePage) {
    switch (item.component) {
      case "home-page":
      case "account-page": {
        const page = pageById.get(item.component);
        const icon = item.component === "home-page"
          ? "⌂"
          : '<svg class="slot-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="7" r="3.2"></circle><path d="M5 20c.7-3.7 3.1-5.6 7-5.6s6.3 1.9 7 5.6"></path></svg>';
        return `<button class="footer-icon-link" type="button" data-route="${pageHref(item.component)}"
          aria-label="${escapeHtml(pageLabel(item.component))}" title="${escapeHtml(pageLabel(item.component))}"
          ${activePage.page === item.component ? 'aria-current="page"' : ""}>${icon}</button>`;
      }
      case "navigation-icon":
        return '<div class="floating-anchor navigation-anchor"><button class="icon-button" type="button" id="navigation-toggle" aria-label="Navigation" title="Navigation" aria-expanded="false"><svg class="slot-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M3 6h18M3 12h18M3 18h18"></path></svg></button><div id="navigation-panel" class="navigation-panel" hidden></div></div>';
      default:
        return "";
    }
  }

  function renderFooter(activePage) {
    return renderFooterModule(activePage, { registry, pageLayout, layoutPermissions, contentByLayout, formComponents, headerSlots, footerSlots, pageById, pageHref, pageLabel, layoutLabel, escapeHtml, getActivePageAndLayout, canAccessLayout, getSelectedColorMode, currentSession, authMessage, renderFixedSlotGrid });
  }

  function pageIconSvg(identity) {
    const icons = {
      "account-page": '<path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z"></path><path d="M4.5 20a7.5 7.5 0 0 1 15 0"></path>',
      "administrator-page": '<path d="M12 3 20 6v5c0 5-3.4 8.3-8 10-4.6-1.7-8-5-8-10V6l8-3Z"></path><path d="m8.5 12 2.2 2.2 4.8-4.8"></path>',
      "content-page": '<rect x="3" y="3" width="8" height="8" rx="1.5"></rect><rect x="13" y="3" width="8" height="8" rx="1.5"></rect><rect x="3" y="13" width="8" height="8" rx="1.5"></rect><rect x="13" y="13" width="8" height="8" rx="1.5"></rect>',
      "home-page": '<path d="m3 10 9-7 9 7"></path><path d="M5.5 9v11h13V9M9.5 20v-6h5v6"></path>',
      "media-page": '<rect x="3" y="4" width="18" height="16" rx="2"></rect><circle cx="8.5" cy="9" r="1.5"></circle><path d="m21 15-5-5L5 20"></path>',
      "preference-page": '<path d="M4 6h16M4 12h16M4 18h16"></path><circle cx="9" cy="6" r="2"></circle><circle cx="15" cy="12" r="2"></circle><circle cx="11" cy="18" r="2"></circle>',
      "root-shell-entry": '<rect x="3" y="3" width="8" height="8" rx="1.5"></rect><rect x="13" y="3" width="8" height="5" rx="1.5"></rect><rect x="13" y="10" width="8" height="11" rx="1.5"></rect><rect x="3" y="13" width="8" height="8" rx="1.5"></rect>',
      "settings-page": '<circle cx="12" cy="12" r="3"></circle><path d="m19.4 15 .1.1 1.4 1.1-1.5 2.6-1.7-.6a8 8 0 0 1-1.7 1l-.3 1.8h-3l-.3-1.8a8 8 0 0 1-1.7-1l-1.7.6-1.5-2.6 1.4-1.1a7 7 0 0 1 0-2l-1.4-1.1 1.5-2.6 1.7.6a8 8 0 0 1 1.7-1L12 7.2h3l.3 1.8a8 8 0 0 1 1.7 1l1.7-.6 1.5 2.6-1.4 1.1a7 7 0 0 1 0 1.9Z"></path>'
    };
    const paths = icons[identity] || '<circle cx="12" cy="12" r="8"></circle><path d="M12 8v8M8 12h8"></path>';
    return '<svg class="page-card-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + paths + '</svg>';
  }

  function renderPageTitleCard() {
    return renderPageTitleCardModule({ registry, pageLayout, layoutPermissions, contentByLayout, formComponents, headerSlots, footerSlots, pageById, pageHref, pageLabel, layoutLabel, escapeHtml, getActivePageAndLayout, canAccessLayout, getSelectedColorMode, currentSession, authMessage, renderFixedSlotGrid });
  }

  function renderInput(component, formId) {
    const definitions = {
      "name-input": { label: "Name", name: "name", type: "text", autocomplete: "name" },
      "email-input": { label: "Email", name: "email", type: "email", autocomplete: "email" },
      "password-input": {
        label: "Password", name: "password", type: "password",
        autocomplete: formId === "sign-up-form" ? "new-password" : "current-password"
      }
    };
    const field = definitions[component];
    if (!field) return "";
    // The field label is shown only as the placeholder; aria-label preserves
    // the accessible name without rendering a separate visible label.
    return `<div class="form-field">
      <input name="${field.name}" type="${field.type}" placeholder="${escapeHtml(field.label)}" aria-label="${escapeHtml(field.label)}" autocomplete="${field.autocomplete}" required ${field.name === "email" ? 'inputmode="email" autocapitalize="none" spellcheck="false"' : ""}>
    </div>`;
  }

  function renderFormButton(component, formId) {
    if (component === "sign-in-button") {
      return formId === "sign-in-form"
        ? '<button type="submit" class="primary-action">Sign In</button>'
        : `<button type="button" class="secondary-action" data-route="${layoutHref("account-page", "sign-in-layout")}">Sign In</button>`;
    }
    if (component === "sign-up-button") {
      return formId === "sign-up-form"
        ? '<button type="submit" class="primary-action">Sign Up</button>'
        : `<button type="button" class="secondary-action" data-route="${layoutHref("account-page", "sign-up-layout")}">Sign Up</button>`;
    }
    return "";
  }

  function renderForm(component) {
    return renderFormModule(component, { registry, pageLayout, layoutPermissions, contentByLayout, formComponents, headerSlots, footerSlots, pageById, pageHref, pageLabel, layoutLabel, escapeHtml, getActivePageAndLayout, canAccessLayout, getSelectedColorMode, currentSession, authMessage, renderFixedSlotGrid });
  }

  function getUserDisplay() {
    const user = currentSession?.user;
    const metadata = user?.user_metadata || {};
    const appMetadata = user?.app_metadata || {};
    return {
      name: metadata.full_name || metadata.name || user?.email || "—",
      email: user?.email || "—",
      // Role is read from trusted app_metadata. User-editable user_metadata
      // is never treated as an authorization source.
      role: appMetadata.role || "Member"
    };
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
    if (middleResizeObserver) {
      middleResizeObserver.disconnect();
      middleResizeObserver = null;
    }
    if (middleResizeHandler) {
      window.removeEventListener("resize", middleResizeHandler);
      middleResizeHandler = null;
    }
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

    // Scroll stages: the title/content ratio is calculated from the Middle Area
    // height remaining after the Layout Pill Button, so the component does not
    // distort the established 2:3 title-to-content allocation.
    const middle = document.querySelector(".middle-area");
    const title = document.querySelector(".document-title-area");
    const content = document.querySelector(".content-area");
    const layoutPill = document.querySelector(".layout-pill-wrap");
    if (middle && title && content) {
      const availableHeight = () => Math.max(0, middle.clientHeight - (layoutPill?.offsetHeight || 0));
      let expandedHeight = availableHeight() * 2 / 5;
      let minimumHeight = availableHeight() / 10;
      let titleHeight = expandedHeight;
      let lastTouchY = null;
      let touchVelocity = 0;
      let touchFrame = null;
      let wheelRemainder = 0;
      let wheelFrame = null;

      const applyTitleHeight = value => {
        titleHeight = Math.max(minimumHeight, Math.min(expandedHeight, value));
        title.style.flex = "0 0 " + titleHeight + "px";
        title.style.height = titleHeight + "px";
      };

      const resizeMiddle = () => {
        const previousExpanded = expandedHeight;
        const wasExpanded = titleHeight >= previousExpanded - 1;
        expandedHeight = availableHeight() * 2 / 5;
        minimumHeight = availableHeight() / 10;
        const resizedHeight = wasExpanded || previousExpanded <= 0
          ? expandedHeight
          : titleHeight / previousExpanded * expandedHeight;
        applyTitleHeight(resizedHeight);
      };
      if (typeof ResizeObserver !== "undefined") {
        middleResizeObserver = new ResizeObserver(resizeMiddle);
        middleResizeObserver.observe(middle);
      } else {
        middleResizeHandler = resizeMiddle;
        window.addEventListener("resize", middleResizeHandler);
      }

      const handleScrollIntent = delta => {
        let remaining = delta;

        if (remaining < 0 && titleHeight > minimumHeight) {
          const amount = Math.min(titleHeight - minimumHeight, -remaining);
          applyTitleHeight(titleHeight - amount);
          remaining += amount;
        } else if (remaining > 0 && middle.scrollTop > 0) {
          const amount = Math.min(middle.scrollTop, remaining);
          middle.scrollTop -= amount;
          remaining -= amount;
        }

        if (remaining < 0 && titleHeight <= minimumHeight) {
          middle.scrollTop += -remaining;
        } else if (remaining > 0 && middle.scrollTop <= 0 && titleHeight < expandedHeight) {
          applyTitleHeight(titleHeight + remaining);
        }
      };

      const animateWheel = () => {
        const step = wheelRemainder * 0.38;
        if (Math.abs(wheelRemainder) < 0.45) {
          handleScrollIntent(wheelRemainder);
          wheelRemainder = 0;
          wheelFrame = null;
          return;
        }
        handleScrollIntent(step);
        wheelRemainder -= step;
        wheelFrame = requestAnimationFrame(animateWheel);
      };

      applyTitleHeight(expandedHeight);

      middle.addEventListener("wheel", event => {
        event.preventDefault();
        stopTouchMomentum();
        const unit = event.deltaMode === 1 ? 16
          : event.deltaMode === 2 ? middle.clientHeight : 1;
        // Wheel/trackpad remains supported as a secondary input.
        wheelRemainder += -event.deltaY * unit * 1.0;
        wheelRemainder = Math.max(-middle.clientHeight * 2,
          Math.min(middle.clientHeight * 2, wheelRemainder));
        if (wheelFrame === null) wheelFrame = requestAnimationFrame(animateWheel);
      }, { passive: false });

      // Mobile touch is the primary scroll input: direct finger tracking
      // plus short momentum after release for a natural swipe experience.
      const stopTouchMomentum = () => {
        if (touchFrame !== null) cancelAnimationFrame(touchFrame);
        touchFrame = null;
        touchVelocity = 0;
      };

      const animateTouchMomentum = () => {
        if (Math.abs(touchVelocity) < 0.35) {
          stopTouchMomentum();
          return;
        }
        handleScrollIntent(touchVelocity);
        touchVelocity *= 0.92;
        touchFrame = requestAnimationFrame(animateTouchMomentum);
      };

      middle.addEventListener("touchstart", event => {
        stopTouchMomentum();
        if (wheelFrame !== null) cancelAnimationFrame(wheelFrame);
        wheelFrame = null;
        wheelRemainder = 0;
        lastTouchY = event.touches[0]?.clientY ?? null;
      }, { passive: true });

      middle.addEventListener("touchmove", event => {
        const currentY = event.touches[0]?.clientY;
        if (lastTouchY === null || currentY === undefined) return;
        const fingerDelta = currentY - lastTouchY;

        // At the fully expanded title and top of the middle scroller,
        // leave downward pull gestures to the browser for native pull-to-refresh.
        if (fingerDelta > 0 && middle.scrollTop <= 0 &&
            titleHeight >= expandedHeight - 1) {
          lastTouchY = currentY;
          touchVelocity = 0;
          return;
        }

        event.preventDefault();
        const scrollDelta = fingerDelta * 1.25;
        handleScrollIntent(scrollDelta);
        touchVelocity = scrollDelta;
        lastTouchY = currentY;
      }, { passive: false });

      middle.addEventListener("touchend", () => {
        lastTouchY = null;
        if (Math.abs(touchVelocity) >= 0.35 && touchFrame === null) {
          touchFrame = requestAnimationFrame(animateTouchMomentum);
        }
      }, { passive: true });

      middle.addEventListener("touchcancel", () => {
        lastTouchY = null;
        stopTouchMomentum();
      }, { passive: true });
    }
    document.getElementById("sign-out-button")?.addEventListener("click", handleSignOut);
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
          <section class="content-area" aria-label="Content Area">
            ${renderContentAreaModule(components, renderComponent)}
          </section>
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