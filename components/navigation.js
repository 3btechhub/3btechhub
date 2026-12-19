const PAGE_ROUTES = [
  { title: "Root", path: "index.html" },
  { title: "Account", path: "pages/account/index.html" },
  { title: "Administration", path: "pages/administration/index.html" },
  { title: "Content", path: "pages/content/index.html" },
  { title: "Preference", path: "pages/preference/index.html" },
  { title: "Setting", path: "pages/setting/index.html" },
  { title: "Structure", path: "pages/structure/index.html" }
];

class SiteNavigation extends HTMLElement {
  connectedCallback() {
    if (this.initialized) return;
    this.initialized = true;
    this.setAttribute("data-structure-id", "Navigation");
    document.querySelector("main")?.setAttribute("data-structure-id", "Main Area");
    document.querySelector("document-title")?.setAttribute("data-structure-id", "Document Title Area");
    this.applyGlobalInteractionRules();
    this.renderShell();
    this.loadPages();
    this.onDocumentClick = event => {
      if (!this.contains(event.target)) this.closeMenu();
    };
    this.onKeydown = event => {
      if (event.key === "Escape") this.closeMenu();
    };
    document.addEventListener("click", this.onDocumentClick);
    document.addEventListener("keydown", this.onKeydown);
  }

  disconnectedCallback() {
    document.removeEventListener("click", this.onDocumentClick);
    document.removeEventListener("keydown", this.onKeydown);
    this.systemColorPreference?.removeEventListener?.("change", this.onSystemColorChange);
  }

  applyGlobalInteractionRules() {
    if (document.getElementById("global-interaction-rules")) return;
    const style = document.createElement("style");
    style.id = "global-interaction-rules";
    style.textContent = `
      *,
      *::before,
      *::after {
        -webkit-tap-highlight-color: transparent;
      }
      body,
      body * {
        -webkit-user-select: none;
        user-select: none;
        -webkit-touch-callout: none;
      }
      input,
      textarea,
      select,
      [contenteditable=""],
      [contenteditable="true"],
      [contenteditable="plaintext-only"],
      [role="textbox"] {
        -webkit-user-select: text;
        user-select: text;
        -webkit-touch-callout: default;
      }
    `;
    document.head.append(style);
  }

  renderShell() {
    this.innerHTML = `
      <style>
        site-navigation {
          position: fixed;
          left: 50%;
          bottom: max(18px, env(safe-area-inset-bottom));
          transform: translateX(-50%);
          z-index: 2147483647;
          font-family: var(--style-font-family, inherit);
          color: var(--style-color-text, #171717);
        }
        site-navigation .navigation-trigger {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 46px;
          height: 46px;
          min-width: 46px;
          min-height: 46px;
          padding: 0;
          border: var(--style-border-width, 1px) solid var(--style-color-border, rgba(0,0,0,.12));
          border-radius: var(--style-radius-pill, 999px);
          background: var(--style-color-surface, #fff);
          color: inherit;
          box-shadow: var(--style-shadow-control, 0 5px 24px rgba(0,0,0,.18));
          font: inherit;
          font-size: var(--style-font-size-control, 14px);
          cursor: pointer;
        }
        site-navigation .navigation-trigger:focus-visible,
        site-navigation .navigation-menu button:focus-visible {
          outline: 2px solid var(--style-color-focus, currentColor);
          outline-offset: 3px;
        }
        site-navigation .navigation-icon {
          display: block;
          width: 22px;
          height: 22px;
          fill: none;
          stroke: currentColor;
          stroke-width: 2;
          stroke-linecap: round;
          stroke-linejoin: round;
        }
        site-navigation .navigation-icon-close {
          display: none;
        }
        site-navigation[open] .navigation-icon-menu {
          display: none;
        }
        site-navigation[open] .navigation-icon-close {
          display: block;
        }
        site-navigation .navigation-menu {
          position: absolute;
          left: 50%;
          bottom: calc(100% + 10px);
          transform: translate(-50%, 8px);
          width: min(280px, calc(100vw - 32px));
          max-height: min(60vh, 420px);
          overflow-y: auto;
          padding: 8px;
          margin: 0;
          list-style: none;
          border: var(--style-border-width, 1px) solid var(--style-color-border-subtle, rgba(0,0,0,.1));
          border-radius: var(--style-radius-medium, 16px);
          background: var(--style-color-surface, #fff);
          box-shadow: var(--style-shadow-floating, 0 8px 32px rgba(0,0,0,.2));
          opacity: 0;
          visibility: hidden;
          pointer-events: none;
          transition: opacity var(--style-motion-fast, 180ms) var(--style-motion-easing, ease),
                      transform var(--style-motion-fast, 180ms) var(--style-motion-easing, ease),
                      visibility var(--style-motion-fast, 180ms);
        }
        site-navigation[open] .navigation-menu {
          transform: translate(-50%, 0);
          opacity: 1;
          visibility: visible;
          pointer-events: auto;
        }
        site-navigation .navigation-menu button {
          display: block;
          width: 100%;
          padding: 11px 12px;
          border-radius: var(--style-radius-small, 9px);
          border: 0;
          background: transparent;
          color: inherit;
          text-align: left;
          font: inherit;
          font-size: var(--style-font-size-control, 14px);
          cursor: pointer;
        }
        site-navigation .navigation-menu button:hover,
        site-navigation .navigation-menu button[aria-current="page"],
        site-navigation .navigation-color-toggle:hover {
          background: var(--style-color-hover, rgba(0,0,0,.07));
        }
        site-navigation .navigation-color-toggle {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 16px;
          width: 100%;
          padding: 11px 12px;
          border: 0;
          border-radius: var(--style-radius-small, 9px);
          background: transparent;
          color: inherit;
          text-align: left;
          font: inherit;
          font-size: var(--style-font-size-control, 14px);
          cursor: pointer;
        }
        site-navigation .navigation-color-switch {
          position: relative;
          flex: 0 0 40px;
          width: 40px;
          height: 22px;
          border-radius: 999px;
          background: var(--style-color-border, #999);
          transition: background var(--style-motion-fast, 180ms) ease;
        }
        site-navigation .navigation-color-switch::after {
          content: "";
          position: absolute;
          top: 3px;
          left: 3px;
          width: 16px;
          height: 16px;
          border-radius: 50%;
          background: var(--style-color-surface, #fff);
          transition: transform var(--style-motion-fast, 180ms) ease;
        }
        site-navigation .navigation-color-toggle[aria-checked="true"] .navigation-color-switch {
          background: var(--style-color-focus, #2563eb);
        }
        site-navigation .navigation-color-toggle[aria-checked="true"] .navigation-color-switch::after {
          transform: translateX(18px);
        }
        site-navigation .navigation-status {
          padding: 10px 12px;
          color: var(--style-color-text-muted, #666);
          font-size: var(--style-font-size-small, 13px);
        }
        @media (prefers-reduced-motion: reduce) {
          site-navigation *,
          site-navigation *::before,
          site-navigation *::after {
            transition: none !important;
          }
        }
      </style>
      <ul class="navigation-menu" id="site-navigation-menu" aria-label="Page navigation">
        <li class="navigation-status">Loading pages…</li>
        <li class="navigation-color-item">
          <button class="navigation-color-toggle" type="button" role="switch" aria-checked="false" aria-label="Dark mode">
            <span>Dark Mode</span><span class="navigation-color-switch" aria-hidden="true"></span>
          </button>
        </li>
      </ul>
      <button class="navigation-trigger" type="button" aria-label="Open navigation" aria-expanded="false" aria-controls="site-navigation-menu">
        <svg class="navigation-icon navigation-icon-menu" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
          <path d="M4 6h16M4 12h16M4 18h16"></path>
        </svg>
        <svg class="navigation-icon navigation-icon-close" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
          <path d="M6 6l12 12M18 6L6 18"></path>
        </svg>
      </button>
    `;
    this.button = this.querySelector(".navigation-trigger");
    this.menu = this.querySelector(".navigation-menu");
    this.colorToggle = this.querySelector(".navigation-color-toggle");
    this.initializeColorMode();
    this.colorToggle.addEventListener("click", () => this.toggleColorMode());
    this.systemColorPreference = window.matchMedia("(prefers-color-scheme: dark)");
    this.onSystemColorChange = () => {
      if (!localStorage.getItem("3b-color-mode")) this.updateColorModeLabel();
    };
    this.systemColorPreference.addEventListener?.("change", this.onSystemColorChange);
    this.button.addEventListener("click", () => {
      const shouldOpen = !this.hasAttribute("open");
      this.toggleAttribute("open", shouldOpen);
      this.button.setAttribute("aria-expanded", String(shouldOpen));
      this.button.setAttribute("aria-label", shouldOpen ? "Close navigation" : "Open navigation");
    });
  }

  initializeColorMode() {
    const savedMode = localStorage.getItem("3b-color-mode");
    if (savedMode === "light" || savedMode === "dark") {
      document.documentElement.dataset.colorMode = savedMode;
    } else {
      document.documentElement.removeAttribute("data-color-mode");
      localStorage.removeItem("3b-color-mode");
    }
    this.updateColorModeLabel();
  }

  toggleColorMode() {
    const explicitMode = document.documentElement.dataset.colorMode;
    const currentlyDark = explicitMode
      ? explicitMode === "dark"
      : this.systemColorPreference?.matches === true;
    const next = currentlyDark ? "light" : "dark";
    document.documentElement.dataset.colorMode = next;
    localStorage.setItem("3b-color-mode", next);
    this.updateColorModeLabel();
  }

  updateColorModeLabel() {
    const explicitMode = document.documentElement.dataset.colorMode;
    const isDark = explicitMode
      ? explicitMode === "dark"
      : this.systemColorPreference?.matches === true;
    if (this.colorToggle) {
      this.colorToggle.setAttribute("aria-checked", String(isDark));
      this.colorToggle.setAttribute("aria-label", "Dark mode " + (isDark ? "on" : "off") + ". Activate to switch to " + (isDark ? "light" : "dark") + " mode.");
    }
  }

  async loadPages() {
    const script = [...document.scripts].find(item =>
      new URL(item.src, location.href).pathname.endsWith("/components/navigation.js")
    );
    if (!script) {
      this.showStatus("Navigation could not be loaded.");
      return;
    }

    const scriptUrl = new URL(script.src, location.href);
    const siteBase = scriptUrl.pathname.slice(0, -"components/navigation.js".length);
    const colorItem = this.menu.querySelector(".navigation-color-item");
    this.menu.querySelector(".navigation-status")?.remove();
    const normalizePath = value => {
      const withoutIndex = value.endsWith("index.html") ? value.slice(0, -10) : value;
      return withoutIndex.endsWith("/") ? withoutIndex.slice(0, -1) : withoutIndex;
    };

    for (const page of PAGE_ROUTES) {
      const item = document.createElement("li");
      const control = document.createElement("button");
      const target = siteBase + page.path;
      control.type = "button";
      control.textContent = page.title;
      control.addEventListener("click", () => {
        this.closeMenu();
        window.location.assign(target);
      });

      if (normalizePath(location.pathname) === normalizePath(new URL(target, location.origin).pathname)) {
        control.setAttribute("aria-current", "page");
      }

      item.append(control);
      this.menu.insertBefore(item, colorItem || null);
    }
  }

  showStatus(message) {
    this.menu.innerHTML = "";
    const item = document.createElement("li");
    item.className = "navigation-status";
    item.textContent = message;
    this.menu.append(item);
  }

  closeMenu() {
    this.removeAttribute("open");
    this.button?.setAttribute("aria-expanded", "false");
    this.button?.setAttribute("aria-label", "Open navigation");
  }
}

if (!customElements.get("site-navigation")) {
  customElements.define("site-navigation", SiteNavigation);
}
