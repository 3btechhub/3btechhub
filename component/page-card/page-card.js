class PageCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this.initialized = false;
    this.grid = null;
    this.emptyState = null;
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
      this.refresh();
      this.dataset.ready = "true";
      this.dispatchEvent(new CustomEvent("app-component-ready", {
        bubbles: true, composed: true,
        detail: { component: "page-card", element: this }
      }));
    } catch (error) {
      this.dispatchEvent(new CustomEvent("app-component-error", {
        bubbles: true, composed: true,
        detail: { component: "page-card", error }
      }));
      console.error("Page Card failed:", error);
    }
  }

  collectPages() {
    const pages = [];
    const seen = new Set();
    for (const source of document.querySelectorAll("[data-page-name][data-page-url]")) {
      const name = source.dataset.pageName?.trim();
      const rawUrl = source.dataset.pageUrl?.trim();
      if (!name || !rawUrl) continue;
      try {
        const url = new URL(rawUrl, document.baseURI);
        if (!["http:", "https:"].includes(url.protocol) || url.origin !== location.origin || seen.has(url.href)) continue;
        seen.add(url.href);
        pages.push({ name, url: url.href });
      } catch { /* Ignore invalid page metadata. */ }
    }
    return pages;
  }

  createPageIcon(name) {
    const key = name.toLowerCase().replace(/[^a-z0-9]+/g, "");
    const paths = {
      home: "M3 10.8 12 3l9 7.8M5.5 9.2V21h13V9.2M9.5 21v-7h5v7",
      account: "M20 21a8 8 0 0 0-16 0M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8",
      content: "M5 3h14v18H5zM8 7h8M8 11h8M8 15h5",
      media: "M3 5h18v14H3zM8 5v14M16 5v14M3 9h5M16 9h5M3 15h5M16 15h5",
      preference: "M4 7h16M4 17h16M9 4v6M15 14v6",
      customization: "M4 6h16M4 12h16M4 18h16M8 4v4M16 10v4M11 16v4",
      administration: "M12 3 4 7v5c0 5 3.5 8 8 9 4.5-1 8-4 8-9V7zM9 12l2 2 4-4",
      settings: "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1-1.8 1.8-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.5v.1h-2.6v-.1a1.7 1.7 0 0 0-1-1.5 1.7 1.7 0 0 0-1.9.3l-.1.1-1.8-1.8.1-.1A1.7 1.7 0 0 0 8 15a1.7 1.7 0 0 0-1.5-1H6.4v-2.6h.1A1.7 1.7 0 0 0 8 10a1.7 1.7 0 0 0-.3-1.9l-.1-.1 1.8-1.8.1.1a1.7 1.7 0 0 0 1.9.3 1.7 1.7 0 0 0 1-1.5V5h2.6v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.9-.3l.1-.1 1.8 1.8-.1.1A1.7 1.7 0 0 0 19.4 10a1.7 1.7 0 0 0 1.5 1h.1v2.6h-.1a1.7 1.7 0 0 0-1.5 1.4z",
      dashboard: "M3 3h8v8H3zM13 3h8v5h-8zM13 10h8v11h-8zM3 13h8v8H3z",
      overview: "M3 12s3-7 9-7 9 7 9 7-3 7-9 7-9-7-9-7zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6",
      signin: "M10 17l5-5-5-5M15 12H3M21 4v16",
      signup: "M12 5v14M5 12h14M20 4v16"
    };
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("aria-hidden", "true");
    svg.classList.add("page-card-icon");
    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute("d", paths[key] || "M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z");
    svg.append(path);
    return svg;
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
      button.append(this.createPageIcon(page.name), title, url);
      button.addEventListener("click", () => this.navigate(page));
      this.grid.append(button);
    }
    this.emptyState.hidden = pages.length > 0;
    this.grid.hidden = pages.length === 0;
    return this;
  }

  navigate(page) {
    const event = new CustomEvent("page-card-navigate", {
      bubbles: true, composed: true, cancelable: true, detail: { ...page }
    });
    if (!this.dispatchEvent(event)) return;
    document.dispatchEvent(new CustomEvent("app-route-request", {
      detail: { url: page.url, title: page.name }
    }));
  }
}

if (!customElements.get("page-card")) customElements.define("page-card", PageCard);
