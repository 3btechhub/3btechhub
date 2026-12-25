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

      this.titleObserver = new MutationObserver(() => this.updateTitle());
      this.titleObserver.observe(document.head, {
        subtree: true,
        childList: true,
        characterData: true
      });

      document.dispatchEvent(new CustomEvent("app-component-ready", { detail: { element: this } }));
    } catch (error) {
      console.error("Document Title Component failed:", error);
      this.dispatchEvent(new CustomEvent("app-component-error", { detail: { error } }));
    }
  }

  disconnectedCallback() {
    this.titleObserver?.disconnect();
  }

  updateTitle() {
    const heading = this.shadowRoot?.querySelector(".document-title");
    if (heading) heading.textContent = document.title.trim() || "3B TECH HUB";
  }
}

if (!customElements.get("document-title")) {
  customElements.define("document-title", DocumentTitle);
}
