(() => {
  "use strict";

  /*
   * Application configuration transcribed directly from the current Notion
   * Page & Layout, Header & Footer, Content Area and Registry databases.
   * Keep this configuration in source code. Do not create JSON data files.
   */

  const pages = [
    {
      id: "account-page",
      label: "Account",
      defaultLayout: "profile-layout",
      childLayouts: ["sign-in-layout", "sign-up-layout", "profile-layout"]
    },
    {
      id: "administrator-page",
      label: "Administrator",
      defaultLayout: "user-layout",
      childLayouts: ["user-layout", "role-layout", "permission-layout"]
    },
    {
      id: "content-page",
      label: "Content",
      defaultLayout: "service-layout",
      childLayouts: ["service-layout", "product-layout", "technician-layout", "workshop-layout"]
    },
    {
      id: "home-page",
      label: "Home",
      defaultLayout: "overview-layout",
      childLayouts: ["overview-layout"]
    },
    {
      id: "media-page",
      label: "Media",
      defaultLayout: "image-layout",
      childLayouts: ["image-layout", "video-layout", "icon-layout"]
    },
    {
      id: "preference-page",
      label: "Preference",
      defaultLayout: "region-layout",
      childLayouts: ["region-layout", "language-layout", "theme-layout", "color-mode-layout"]
    },
    {
      id: "root-shell-entry",
      label: "Root",
      defaultLayout: "dashboard-layout",
      childLayouts: ["dashboard-layout"]
    },
    {
      id: "settings-page",
      label: "Settings",
      defaultLayout: "brand-layout",
      childLayouts: ["brand-layout", "notification-layout", "navigation-layout", "activity-logs-layout"]
    }
  ];

  // Content Area database: Layout Name -> Contained component.
  const contentByLayout = {
    "dashboard-layout": ["page-title-card"],
    "overview-layout": ["brand-intro-display"],
    "sign-in-layout": ["sign-in-form"],
    "sign-up-layout": ["sign-up-form"],
    "profile-layout": ["user-profile-display"]
  };

  // Header & Footer database, ordered by Slot Number.
  const headerSlots = [
    { slot: 1, component: "brand-logo-display", as: "Normal" },
    { slot: 2, component: "brand-title-display", as: "Normal" },
    { slot: 3, component: "notification-icon", as: "Clickable Icon" }
  ];

  const footerSlots = [
    { slot: 1, component: "home-page", as: "Clickable Icon" },
    { slot: 2, component: "account-page", as: "Clickable Icon" },
    { slot: 3, component: "navigation-icon", as: "Clickable Icon" }
  ];

  const app = document.getElementById("app");
  const pageById = new Map(pages.map(page => [page.id, page]));
  const pageByRoute = new Map(
    pages.map(page => [page.id === "root-shell-entry" ? "/" : "/" + page.id.replace(/-page$/, ""), page])
  );

  const escapeHtml = value => String(value).replace(/[&<>"']/g, character => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  }[character]));

  function currentLocation() {
    const raw = location.hash.replace(/^#/, "") || "/";
    const [path, query = ""] = raw.split("?");
    return {
      path: decodeURIComponent(path || "/"),
      params: new URLSearchParams(query)
    };
  }

  function currentPageAndLayout() {
    const current = currentLocation();
    const page = pageByRoute.get(current.path) || pageById.get("root-shell-entry");
    const requestedLayout = current.params.get("layout");
    const layout = requestedLayout && page.childLayouts.includes(requestedLayout)
      ? requestedLayout
      : page.defaultLayout;
    return { page, layout };
  }

  function pageHref(pageId) {
    const page = pageById.get(pageId);
    if (!page) return "#/";
    return page.id === "root-shell-entry" ? "#/" : "#/" + page.id.replace(/-page$/, "");
  }

  function layoutHref(pageId, layoutId) {
    const page = pageById.get(pageId);
    if (!page || !page.childLayouts.includes(layoutId)) return pageHref(pageId);
    const base = page.id === "root-shell-entry" ? "/" : "/" + page.id.replace(/-page$/, "");
    return "#" + base + "?layout=" + encodeURIComponent(layoutId);
  }

  function renderHeaderComponent(component) {
    switch (component) {
      case "brand-logo-display":
        return '<a class="brand-mark" href="#/" aria-label="3B TECH HUB home">3B</a>';
      case "brand-title-display":
        return '<a class="brand-title" href="#/">3B TECH HUB</a>';
      case "notification-icon":
        return '<button class="icon-button" type="button" aria-label="Notifications" title="Notifications">•</button>';
      default:
        return "";
    }
  }

  function renderHeader() {
    const left = headerSlots
      .filter(item => item.slot < 3)
      .sort((a, b) => a.slot - b.slot)
      .map(item => renderHeaderComponent(item.component))
      .join("");
    const right = headerSlots
      .filter(item => item.slot >= 3)
      .sort((a, b) => a.slot - b.slot)
      .map(item => renderHeaderComponent(item.component))
      .join("");

    return `<header class="header-area">
      <div class="slot-row">
        <div class="slot-group">${left}</div>
        <div class="slot-group">${right}</div>
      </div>
    </header>`;
  }

  function renderFooterComponent(component, activePage) {
    switch (component) {
      case "home-page":
        return `<a class="footer-link" href="${pageHref("home-page")}" ${activePage.id === "home-page" ? 'aria-current="page"' : ""}>Home</a>`;
      case "account-page":
        return `<a class="footer-link" href="${pageHref("account-page")}" ${activePage.id === "account-page" ? 'aria-current="page"' : ""}>Account</a>`;
      case "navigation-icon":
        return '<button class="icon-button" type="button" id="navigation-toggle" aria-label="Navigation" aria-expanded="false">☰</button>';
      default:
        return "";
    }
  }

  function renderFooter(activePage) {
    const slots = footerSlots
      .slice()
      .sort((a, b) => a.slot - b.slot)
      .map(item => renderFooterComponent(item.component, activePage))
      .join("");

    return `<footer class="footer-area">
      <nav class="footer-links" aria-label="Footer">${slots}</nav>
      <div id="navigation-panel" class="navigation-panel" hidden></div>
    </footer>`;
  }

  function renderPageTitleCard() {
    // The Root card lists Pages, not Layout records, and does not list itself.
    const mainPages = pages.filter(page => page.id !== "root-shell-entry");
    return `<div class="page-card-grid">${mainPages.map(page =>
      `<a class="page-card" href="${pageHref(page.id)}">${escapeHtml(page.label)}</a>`
    ).join("")}</div>`;
  }

  function renderSignInForm() {
    return `<div class="component-panel">
      <form class="form-card" id="sign-in-form">
        <label>Email
          <input name="email" type="email" autocomplete="username" required>
        </label>
        <label>Password
          <input name="password" type="password" autocomplete="current-password" required>
        </label>
        <div class="form-actions">
          <button type="submit">Sign In</button>
          <a class="form-secondary-action" href="${layoutHref("account-page", "sign-up-layout")}">Sign Up</a>
        </div>
      </form>
    </div>`;
  }

  function renderSignUpForm() {
    return `<div class="component-panel">
      <form class="form-card" id="sign-up-form">
        <label>Name
          <input name="name" type="text" autocomplete="name" required>
        </label>
        <label>Email
          <input name="email" type="email" autocomplete="email" required>
        </label>
        <label>Password
          <input name="password" type="password" autocomplete="new-password" required>
        </label>
        <div class="form-actions">
          <button type="submit">Sign Up</button>
          <a class="form-secondary-action" href="${layoutHref("account-page", "sign-in-layout")}">Sign In</a>
        </div>
      </form>
    </div>`;
  }

  function renderUserProfileDisplay() {
    return `<section class="component-panel profile-card" aria-label="User Profile">
      <div class="profile-field"><span>Name</span><strong>—</strong></div>
      <div class="profile-field"><span>Role</span><strong>—</strong></div>
      <div class="profile-field"><span>Email</span><strong>—</strong></div>
      <a class="profile-sign-out" href="${layoutHref("account-page", "sign-in-layout")}">Sign Out</a>
    </section>`;
  }

  function renderContentComponent(component) {
    switch (component) {
      case "page-title-card":
        return renderPageTitleCard();
      case "brand-intro-display":
        return '<section class="brand-intro"><h2>3B TECH HUB</h2></section>';
      case "sign-in-form":
        return renderSignInForm();
      case "sign-up-form":
        return renderSignUpForm();
      case "user-profile-display":
        return renderUserProfileDisplay();
      default:
        return "";
    }
  }

  function renderContentArea(layout) {
    const components = contentByLayout[layout] || [];
    return components.map(renderContentComponent).join("");
  }

  function renderNavigationPanel() {
    const mainPages = pages.filter(page => page.id !== "root-shell-entry");
    return `<div class="page-card-grid">${mainPages.map(page =>
      `<a class="page-card" href="${pageHref(page.id)}">${escapeHtml(page.label)}</a>`
    ).join("")}</div>`;
  }

  function bindInteractions() {
    const navigationButton = document.getElementById("navigation-toggle");
    const navigationPanel = document.getElementById("navigation-panel");

    navigationButton?.addEventListener("click", () => {
      const isOpen = navigationButton.getAttribute("aria-expanded") === "true";
      navigationButton.setAttribute("aria-expanded", String(!isOpen));
      navigationPanel.hidden = isOpen;
      navigationPanel.innerHTML = isOpen ? "" : renderNavigationPanel();
    });

    document.getElementById("sign-in-form")?.addEventListener("submit", event => {
      event.preventDefault();
    });

    document.getElementById("sign-up-form")?.addEventListener("submit", event => {
      event.preventDefault();
    });
  }

  function render() {
    const { page, layout } = currentPageAndLayout();

    // Every Layout uses the same fixed Main Area sequence.
    // Document Title Area remains an independent, currently empty structural area.
    app.innerHTML = `<div class="app-shell">
      <div class="main-area">
        ${renderHeader()}
        <section class="document-title-area" aria-label="Document Title Area"></section>
        <main class="content-area">${renderContentArea(layout)}</main>
        ${renderFooter(page)}
      </div>
    </div>`;

    bindInteractions();
    document.title = page.label === "Root" ? "3B TECH HUB" : page.label + " | 3B TECH HUB";
  }

  window.addEventListener("hashchange", render);
  if (!location.hash) {
    history.replaceState(null, "", location.pathname + location.search + "#/");
  }
  render();
})();