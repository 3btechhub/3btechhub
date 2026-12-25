class PageCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this.initialized = false;
    this.grid = null;
    this.emptyState = null;
    this.outletSelector = this.getAttribute("outlet") || "[data-router-outlet]";
    this.handlePopState = () => this.renderRoute(window.location.href, { history: false });
  }

  async connectedCallback() {
    if (this.initialized) return;

    try {
      const response = await fetch(new URL("./page-card.html", import.meta.url));
      if (!response.ok) throw new Error("Unable to load Page Card markup.");

      const template = document.createElement("template");
      template.innerHTML = await response.text();

      const style = document.createElement("link");
      style.rel = "stylesheet";
      style.href = new URL("./page-card.css", import.meta.url).href;

      await new Promise((resolve, reject) => {
        style.onload = resolve;
        style.onerror = () => reject(new Error("Unable to load Page Card styles."));
        this.shadowRoot.append(style);
      });

      this.shadowRoot.append(template.content.cloneNode(true));
      this.grid = this.shadowRoot.querySelector(".page-grid");
      this.emptyState = this.shadowRoot.querySelector(".empty-state");
      this.initialized = true;
      window.addEventListener("popstate", this.handlePopState);
      this.refresh();
      this.dataset.ready = "true";

      this.dispatchEvent(new CustomEvent("app-component-ready", {
        bubbles: true,
        composed: true,
        detail: { component: "page-card", element: this }
      }));
    } catch (error) {
      this.dispatchEvent(new CustomEvent("app-component-error", {
        bubbles: true,
        composed: true,
        detail: { component: "page-card", error }
      }));
      console.error("Page Card failed:", error);
    }
  }

  disconnectedCallback() {
    window.removeEventListener("popstate", this.handlePopState);
  }

  collectPages() {
    const sources = document.querySelectorAll("[data-page-name][data-page-url]");
    const pages = [];
    const seen = new Set();

    for (const source of sources) {
      const name = source.dataset.pageName?.trim();
      const rawUrl = source.dataset.pageUrl?.trim();
      if (!name || !rawUrl) continue;

      let url;
      try {
        url = new URL(rawUrl, document.baseURI);
      } catch {
        continue;
      }

      if (!["http:", "https:"].includes(url.protocol) || url.origin !== window.location.origin) continue;
      if (seen.has(url.href)) continue;

      seen.add(url.href);
      pages.push({ name, url: url.href });
    }

    return pages;
  }

  refresh() {
    if (!this.grid || !this.emptyState) return this;

    const pages = this.collectPages();
    this.grid.replaceChildren();

    for (const page of pages) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "page-card-button";
      button.setAttribute("part", "card");
      button.setAttribute("aria-label", `Open ${page.name}`);

      const title = document.createElement("span");
      title.className = "page-card-title";
      title.setAttribute("part", "title");
      title.textContent = page.name;

      const url = document.createElement("span");
      url.className = "page-card-url";
      url.setAttribute("part", "url");
      url.textContent = new URL(page.url).pathname;

      button.append(title, url);
      button.addEventListener("click", () => this.navigate(page));
      this.grid.append(button);
    }

    this.emptyState.hidden = pages.length > 0;
    this.grid.hidden = pages.length === 0;
    return this;
  }

  async navigate(page) {
    const event = new CustomEvent("page-card-navigate", {
      bubbles: true,
      composed: true,
      cancelable: true,
      detail: { ...page }
    });

    if (!this.dispatchEvent(event)) return;
    await this.routeTo(page.url, { title: page.name });
  }

  async routeTo(rawUrl, options = {}) {
    const target = new URL(rawUrl, window.location.href);
    if (target.origin !== window.location.origin) {
      throw new Error("SPA routes must use the same origin.");
    }

    await this.renderRoute(target.href, {
      history: options.history !== false,
      replace: options.replace === true,
      title: options.title
    });
  }

  async renderRoute(url, options = {}) {
    const outlet = document.querySelector(this.outletSelector);
    if (!outlet) {
      this.dispatchEvent(new CustomEvent("app-route-error", {
        bubbles: true,
        composed: true,
        detail: { url, error: new Error(`Router outlet not found: ${this.outletSelector}`) }
      }));
      return;
    }

    try {
      const response = await fetch(url, {
        headers: { "X-Requested-With": "SPA-Router" }
      });
      if (!response.ok) throw new Error(`Route request failed: ${response.status}`);

      const html = await response.text();
      const parsed = new DOMParser().parseFromString(html, "text/html");
      const content = document.createDocumentFragment();

      for (const node of [...parsed.body.childNodes]) {
        if (node.nodeName === "SCRIPT") continue;
        content.append(document.importNode(node, true));
      }

      for (const stylesheet of parsed.head.querySelectorAll('link[rel="stylesheet"][href]')) {
        const href = new URL(stylesheet.getAttribute("href"), url).href;
        if (!document.head.querySelector(`link[rel="stylesheet"][href="${CSS.escape(href)}"]`)) {
          const link = document.createElement("link");
          link.rel = "stylesheet";
          link.href = href;
          document.head.append(link);
        }
      }

      outlet.replaceChildren(content);

      for (const script of parsed.body.querySelectorAll('script[type="module"][src]')) {
        const scriptUrl = new URL(script.getAttribute("src"), url).href;
        await import(scriptUrl);
      }

      document.title = options.title || parsed.title || document.title;

      if (options.history !== false) {
        const method = options.replace ? "replaceState" : "pushState";
        window.history[method]({ pageUrl: url }, "", url);
      }

      document.dispatchEvent(new CustomEvent("app-route-changed", {
        detail: { url, title: document.title }
      }));
    } catch (error) {
      document.dispatchEvent(new CustomEvent("app-route-error", {
        detail: { url, error }
      }));
      console.error("SPA route failed:", error);
    }
  }
}

if (!customElements.get("page-card")) {
  customElements.define("page-card", PageCard);
}