(() => {
  "use strict";

  // Configuration is maintained directly in source code from the Notion databases.
  // No JSON data files are used.

  const pages = [
    { id: "account-page", label: "Account", route: "/account", defaultLayout: "profile-layout", layouts: ["sign-in-layout", "sign-up-layout", "profile-layout"] },
    { id: "administrator-page", label: "Administrator", route: "/administrator", defaultLayout: "user-layout", layouts: ["user-layout", "role-layout", "permission-layout"] },
    { id: "content-page", label: "Content", route: "/content", defaultLayout: "service-layout", layouts: ["service-layout", "product-layout", "technician-layout", "workshop-layout"] },
    { id: "home-page", label: "Home", route: "/home", defaultLayout: "overview-layout", layouts: ["overview-layout"] },
    { id: "media-page", label: "Media", route: "/media", defaultLayout: "image-layout", layouts: ["image-layout", "video-layout", "icon-layout"] },
    { id: "preference-page", label: "Preference", route: "/preference", defaultLayout: "region-layout", layouts: ["region-layout", "language-layout", "theme-layout", "color-mode-layout"] },
    { id: "root-shell-entry", label: "Root", route: "/", defaultLayout: "dashboard-layout", layouts: ["dashboard-layout"] },
    { id: "settings-page", label: "Settings", route: "/settings", defaultLayout: "brand-layout", layouts: ["brand-layout", "notification-layout", "navigation-layout", "activity-logs-layout"] }
  ];

  // Page & Layout database: Child Layout and Default Layout relations.
  const pageLayoutRecords = pages;

  // Header & Footer database: rows ordered by Slot Number.
  // Only relation targets present in the active Registry are rendered.
  const headerSlots = [
    { area: "header-area", slot: 1, component: "brand-logo-display", as: "Normal" },
    { area: "header-area", slot: 2, component: "brand-title-display", as: "Normal" },
    { area: "header-area", slot: 3, component: "notification-icon", as: "Clickable Icon" }
  ];

  const footerSlots = [
    { area: "footer-area", slot: 1, component: "home-page", as: "Clickable Icon" },
    { area: "footer-area", slot: 2, component: "account-page", as: "Clickable Icon" },
    { area: "footer-area", slot: 3, component: "navigation-icon", as: "Clickable Icon" }
  ];

  // Content Area database: Layout Name -> Contained Registry item.
  const contentByLayout = {
    "dashboard-layout": ["page-title-card"],
    "overview-layout": ["brand-intro-display"],
    "sign-in-layout": ["sign-in-form"],
    "sign-up-layout": ["sign-up-form"],
    "profile-layout": ["user-profile-display"]
  };

  // Explicit component membership from the 3B TECH HUB page instructions.
  const formComponents = {
    "sign-in-form": ["email-input", "password-input", "sign-up-button", "sign-in-button"],
    "sign-up-form": ["name-input", "email-input", "password-input", "sign-up-button", "sign-in-button"],
    "user-profile-display": ["name-display", "role-display", "email-display", "sign-out-button"]
  };

  const app = document.getElementById("app");
  const pageByRoute = new Map(pageLayoutRecords.map(page => [page.route, page]));
  const pageById = new Map(pageLayoutRecords.map(page => [page.id, page]));

  const escapeHtml = value => String(value).replace(/[&<>"']/g, character => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[character]));

  function getLocation() {
    const raw = location.hash.replace(/^#/, "") || "/";
    const [path, query = ""] = raw.split("?");
    return { path: decodeURIComponent(path || "/"), params: new URLSearchParams(query) };
  }

  function getActivePageAndLayout() {
    const current = getLocation();
    const page = pageByRoute.get(current.path) || pageById.get("root-shell-entry");
    const requestedLayout = current.params.get("layout");
    const layout = requestedLayout && page.layouts.includes(requestedLayout)
      ? requestedLayout
      : page.defaultLayout;
    return { page, layout };
  }

  function pageHref(pageId) {
    const page = pageById.get(pageId);
    return page ? "#" + page.route : "#/";
  }

  function layoutHref(pageId, layoutId) {
    const page = pageById.get(pageId);
    if (!page || !page.layouts.includes(layoutId)) return pageHref(pageId);
    return "#" + page.route + "?layout=" + encodeURIComponent(layoutId);
  }

  function titleCaseIdentity(identity) {
    return identity.replace(/-layout$/, "").split("-")
      .map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(" ");
  }

  function renderHeaderComponent(component) {
    switch (component) {
      case "brand-logo-display":
        return '<a class="brand-mark" href="#/" aria-label="3B TECH HUB">3B</a>';
      case "brand-title-display":
        return '<a class="brand-title" href="#/">3B TECH HUB</a>';
      case "notification-icon":
        return '<button class="icon-button" type="button" aria-label="Notifications" title="Notifications">•</button>';
      default:
        return "";
    }
  }

  function renderHeader() {
    const slots = headerSlots.slice().sort((a, b) => a.slot - b.slot);
    const start = slots.filter(item => item.slot < 3).map(item => renderHeaderComponent(item.component)).join("");
    const end = slots.filter(item => item.slot >= 3).map(item => renderHeaderComponent(item.component)).join("");
    return `<header class="header-area">
      <div class="slot-row">
        <div class="slot-group">${start}</div>
        <div class="slot-group">${end}</div>
      </div>
    </header>`;
  }

  function renderFooterComponent(component, activePage) {
    switch (component) {
      case "home-page":
      case "account-page": {
        const page = pageById.get(component);
        const icon = component === "home-page" ? "⌂" : "◉";
        return `<a class="footer-icon-link" href="${pageHref(component)}" aria-label="${escapeHtml(page.label)}" title="${escapeHtml(page.label)}" ${activePage.id === component ? 'aria-current="page"' : ""}>${icon}</a>`;
      }
      case "navigation-icon":
        return '<button class="icon-button" type="button" id="navigation-toggle" aria-label="Navigation" aria-expanded="false">☰</button>';
      default:
        return "";
    }
  }

  function renderFooter(activePage) {
    const slots = footerSlots.slice().sort((a, b) => a.slot - b.slot);
    return `<footer class="footer-area">
      <nav class="footer-links" aria-label="Footer">${slots.map(item => renderFooterComponent(item.component, activePage)).join("")}</nav>
      <div id="navigation-panel" class="navigation-panel" hidden></div>
    </footer>`;
  }

  function renderPageTitleCard() {
    // Root is also a Page in Notion, so every Page record is represented.
    return `<div class="page-card-grid">${pages.map(page =>
      `<a class="page-card" href="${pageHref(page.id)}">${escapeHtml(page.label)}</a>`
    ).join("")}</div>`;
  }

  function renderInput(component) {
    const definitions = {
      "name-input": { label: "Name", name: "name", type: "text", autocomplete: "name" },
      "email-input": { label: "Email", name: "email", type: "email", autocomplete: "email" },
      "password-input": { label: "Password", name: "password", type: "password", autocomplete: "current-password" }
    };
    const field = definitions[component];
    if (!field) return "";
    return `<label class="form-field">${field.label}
      <input name="${field.name}" type="${field.type}" autocomplete="${field.autocomplete}" required>
    </label>`;
  }

  function renderFormButton(component, formId) {
    if (component === "sign-in-button") {
      return formId === "sign-in-form"
        ? '<button type="submit" class="primary-action">Sign In</button>'
        : `<a class="secondary-action" href="${layoutHref("account-page", "sign-in-layout")}">Sign In</a>`;
    }
    if (component === "sign-up-button") {
      return formId === "sign-up-form"
        ? '<button type="submit" class="primary-action">Sign Up</button>'
        : `<a class="secondary-action" href="${layoutHref("account-page", "sign-up-layout")}">Sign Up</a>`;
    }
    return "";
  }

  function renderForm(component) {
    const components = formComponents[component] || [];
    const formId = component;
    const contents = components.map(item => {
      if (item.endsWith("-input")) return renderInput(item);
      if (item.endsWith("-button")) return renderFormButton(item, formId);
      return "";
    }).join("");
    return `<div class="component-panel">
      <form class="form-card" id="${formId}">${contents}</form>
    </div>`;
  }

  function renderUserProfile() {
    const components = formComponents["user-profile-display"];
    const fields = {
      "name-display": ["Name", "—"],
      "role-display": ["Role", "—"],
      "email-display": ["Email", "—"]
    };
    return `<section class="component-panel profile-card" aria-label="User Profile">
      ${components.filter(item => fields[item]).map(item =>
        `<div class="profile-field"><span>${fields[item][0]}</span><strong>${fields[item][1]}</strong></div>`
      ).join("")}
      <a class="profile-sign-out" href="${layoutHref("account-page", "sign-in-layout")}">Sign Out</a>
    </section>`;
  }

  function renderDocumentTitleDisplay(layout) {
    return `<h1>${escapeHtml(titleCaseIdentity(layout))}</h1>`;
  }

  function renderComponent(component) {
    switch (component) {
      case "page-title-card":
        return renderPageTitleCard();
      case "brand-intro-display":
        return '<section class="brand-intro"><h2>3B TECH HUB</h2></section>';
      case "sign-in-form":
      case "sign-up-form":
        return renderForm(component);
      case "user-profile-display":
        return renderUserProfile();
      default:
        return "";
    }
  }

  function renderNavigationPanel() {
    return `<div class="page-card-grid">${pages.map(page =>
      `<a class="page-card" href="${pageHref(page.id)}">${escapeHtml(page.label)}</a>`
    ).join("")}</div>`;
  }

  function bindInteractions() {
    const toggle = document.getElementById("navigation-toggle");
    const panel = document.getElementById("navigation-panel");
    toggle?.addEventListener("click", () => {
      const open = toggle.getAttribute("aria-expanded") === "true";
      toggle.setAttribute("aria-expanded", String(!open));
      panel.hidden = open;
      panel.innerHTML = open ? "" : renderNavigationPanel();
    });

    ["sign-in-form", "sign-up-form"].forEach(id => {
      document.getElementById(id)?.addEventListener("submit", event => event.preventDefault());
    });
  }

  function render() {
    const { page, layout } = getActivePageAndLayout();
    const layoutTitle = titleCaseIdentity(layout);
    const components = contentByLayout[layout] || [];

    app.innerHTML = `<div class="app-shell">
      <main class="main-area">
        ${renderHeader()}
        <section class="document-title-area" aria-label="Document Title Area">
          ${renderDocumentTitleDisplay(layout)}
        </section>
        <section class="content-area" aria-label="Content Area">
          ${components.map(renderComponent).join("")}
        </section>
        ${renderFooter(page)}
      </main>
    </div>`;

    bindInteractions();
    document.title = layoutTitle + " | 3B TECH HUB";
  }

  window.addEventListener("hashchange", render);
  if (!location.hash) history.replaceState(null, "", location.pathname + location.search + "#/");
  render();
})();