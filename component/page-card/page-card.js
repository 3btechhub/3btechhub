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
