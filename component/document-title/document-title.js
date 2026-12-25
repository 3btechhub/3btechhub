class DocumentTitle extends HTMLElement {
  async connectedCallback() {
    if (this.shadowRoot) {
      this.updateTitle();
      return;
    }

    const root = this.attachShadow({ mode: "open" });

    try {
      const markup = await fetch(new URL("./document-title.html", import.meta.url)).then((response) => {
        if (!response.ok) throw new Error("Unable to load Document Title markup.");
        return response.text();
      });

      const template = document.createElement("template");
      template.innerHTML = markup;
      const link = document.createElement("link");
      link.rel = "stylesheet";
      link.href = new URL("./document-title.css", import.meta.url).href;
      await new Promise((resolve, reject) => {
        link.onload = resolve;
        link.onerror = () => reject(new Error("Unable to load Document Title stylesheet."));
        root.append(link);
      });

      root.append(template.content.cloneNode(true));
      this.dataset.ready = "true";
      this.updateTitle();
      this.dataset.visible = "true";

      this.titleObserver = new MutationObserver(() => this.updateTitle());
      this.titleObserver.observe(document.head, {
        subtree: true,
        childList: true,
        characterData: true
      });
      this.onRouteChanged = (event) => {
        if (event.detail?.title) this.updateTitle(event.detail.title);
      };
      document.addEventListener("app-route-changed", this.onRouteChanged);

      document.dispatchEvent(new CustomEvent("app-component-ready", { detail: { element: this } }));
    } catch (error) {
      console.error("Document Title Component failed:", error);
      this.dispatchEvent(new CustomEvent("app-component-error", { detail: { error } }));
    }
  }

  disconnectedCallback() {
    this.titleObserver?.disconnect();
    if (this.onRouteChanged) {
      document.removeEventListener("app-route-changed", this.onRouteChanged);
    }
  }

  updateTitle(activeTitle = document.title) {
    const heading = this.shadowRoot?.querySelector(".document-title");
    if (heading) heading.textContent = String(activeTitle).trim() || "Untitled";
  }
}

if (!customElements.get("document-title")) {
  customElements.define("document-title", DocumentTitle);
}
