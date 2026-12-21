(() => {
  "use strict";

  // These entries are implemented directly from the current Notion databases.
  const pages = [
    { id: "account-page", label: "Account", defaultLayout: "profile-layout", layouts: ["profile-layout", "sign-up-layout", "user-layout"] },
    { id: "administrator-page", label: "Administrator", defaultLayout: "user-layout", layouts: ["user-layout", "role-layout", "permission-layout"] },
    { id: "content-page", label: "Content", defaultLayout: "service-layout", layouts: ["service-layout", "product-layout", "technician-layout", "workshop-layout"] },
    { id: "home-page", label: "Home", defaultLayout: "overview-layout", layouts: ["overview-layout"] },
    { id: "media-page", label: "Media", defaultLayout: "image-layout", layouts: ["image-layout", "video-layout", "icon-layout"] },
    { id: "preference-page", label: "Preference", defaultLayout: "region-layout", layouts: ["region-layout", "language-layout", "theme-layout", "color-mode-layout"] },
    { id: "root-shell-entry", label: "Root", defaultLayout: "dashboard-layout", layouts: ["dashboard-layout"] },
    { id: "settings-page", label: "Settings", defaultLayout: "brand-layout", layouts: ["brand-layout", "notification-layout", "navigation-layout", "activity-logs-layout"] }
  ];

  const contentByLayout = {
    "dashboard-layout": ["page-title-card"],
    "overview-layout": ["brand-intro-display"],
    "sign-in-layout": ["sign-in-form"],
    "sign-up-layout": ["sign-up-form"],
    "profile-layout": ["user-profile-display"]
  };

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
  const titleCase = value => value.split("-").map(part => part.charAt(0).toUpperCase() + part.slice(1)).join(" ");
  const routeFor = id => id === "root-shell-entry" ? "/" : "/" + id.replace(/-page$/, "");
  const currentPath = () => decodeURIComponent(location.hash.replace(/^#/, "") || "/");
  const findPage = path => pages.find(page => routeFor(page.id) === path) || pages.find(page => page.id === "root-shell-entry");
  const escapeHtml = value => String(value).replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char]));

  function renderHeader() {
    return `<header class="header-area"><div class="slot-row">
      <div class="slot-group">
        <a class="brand" href="#/" aria-label="3B TECH HUB home">
          <span class="brand-mark" aria-hidden="true">3B</span>
          <span class="brand-title">3B TECH HUB</span>
        </a>
      </div>
      <div class="slot-group">
        <button class="icon-button" type="button" aria-label="Notifications" title="Notifications">•</button>
      </div>
    </div></header>`;
  }

  function renderFooter(activePage) {
    return `<footer class="footer-area"><nav class="footer-links" aria-label="Footer">
      <a class="footer-link" href="#${routeFor("home-page")}" ${activePage.id === "home-page" ? 'aria-current="page"' : ""}>Home</a>
      <a class="footer-link" href="#${routeFor("account-page")}" ${activePage.id === "account-page" ? 'aria-current="page"' : ""}>Account</a>
      <button class="icon-button" type="button" id="navigation-toggle" aria-label="Navigation" aria-expanded="false">☰</button>
    </nav><div id="navigation-panel" hidden></div></footer>`;
  }

  function renderPageCards() {
    const childPages = pages.filter(page => page.id !== "root-shell-entry");
    return `<div class="page-card-grid">${childPages.map(page =>
      `<a class="page-card" href="#${routeFor(page.id)}">${escapeHtml(page.label)}</a>`
    ).join("")}</div>`;
  }

  function renderSignIn() {
    return `<div class="component-panel"><form class="form-card" id="sign-in-form">
      <label>Email<input name="email" type="email" autocomplete="username" required></label>
      <label>Password<input name="password" type="password" autocomplete="current-password" required></label>
      <button type="submit">Sign In</button>
    </form></div>`;
  }

  function renderSignUp() {
    return `<div class="component-panel"><form class="form-card" id="sign-up-form">
      <label>Name<input name="name" type="text" autocomplete="name" required></label>
      <label>Email<input name="email" type="email" autocomplete="email" required></label>
      <label>Password<input name="password" type="password" autocomplete="new-password" required></label>
      <button type="submit">Sign Up</button>
    </form></div>`;
  }

  function renderComponent(component, page) {
    switch (component) {
      case "page-title-card": return renderPageCards();
      case "brand-intro-display": return '<section class="brand-intro"><h2>3B TECH HUB</h2></section>';
      case "user-profile-display": return '<div class="empty-content" aria-label="User profile"></div>';
      case "sign-in-form": return renderSignIn();
      case "sign-up-form": return renderSignUp();
      default: return '<div class="empty-content"></div>';
    }
  }

  function render() {
    const page = findPage(currentPath());
    const layout = page.defaultLayout;
    const components = contentByLayout[layout] || [];
    const content = components.map(component => renderComponent(component, page)).join("");
    app.innerHTML = `<div class="app-shell"><div class="main-area">
      ${renderHeader()}
      <section class="document-title-area"><h1>${escapeHtml(page.label)}</h1></section>
      <main class="content-area">${content}</main>
      ${renderFooter(page)}
    </div></div>`;

    const navButton = document.getElementById("navigation-toggle");
    const navPanel = document.getElementById("navigation-panel");
    navButton?.addEventListener("click", () => {
      const open = navButton.getAttribute("aria-expanded") !== "true";
      navButton.setAttribute("aria-expanded", String(open));
      navPanel.hidden = !open;
      navPanel.innerHTML = open ? `<div class="page-card-grid">${pages.filter(item => item.id !== "root-shell-entry").map(item => `<a class="page-card" href="#${routeFor(item.id)}">${escapeHtml(item.label)}</a>`).join("")}</div>` : "";
    });
    document.getElementById("sign-in-form")?.addEventListener("submit", event => event.preventDefault());
    document.getElementById("sign-up-form")?.addEventListener("submit", event => event.preventDefault());
    document.title = page.label === "Root" ? "3B TECH HUB" : page.label + " | 3B TECH HUB";
  }

  window.addEventListener("hashchange", render);
  if (!location.hash) history.replaceState(null, "", location.pathname + location.search + "#/");
  render();
})();