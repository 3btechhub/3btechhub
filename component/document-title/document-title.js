class DocumentTitle extends HTMLElement {
  async connectedCallback() {
    if (this.shadowRoot) {
      this.updateTitle();
      return;
    }

    const root = this.attachShadow({ mode: "open" });

    try {
      const [markup, stylesheet] = await Promise.all([
        fetch(new URL("./document-title.html", import.meta.url)).then((response) => {
          if (!response.ok) throw new Error("Unable to load Document Title markup.");
          return response.text();
        }),
        Promise.resolve(new URL("./document-title.css", import.meta.url).href)
      ]);

      const template = document.createElement("template");
      template.innerHTML = markup;
      const link = document.createElement("link");
      link.rel = "stylesheet";
      link.href = stylesheet;
      root.append(link, template.content.cloneNode(true));
      this.dataset.ready = "true";
      this.updateTitle();

      this.titleObserver = new MutationObserver(() => this.updateTitle());
      this.titleObserver.observe(document.head, {
        subtree: true,
        childList: true,
        characterData: true
      });

      document.dispatchEvent(new CustomEvent("app-part-ready", { detail: { type: "component" } }));
    } catch (error) {
      console.error("Document Title Component failed:", error);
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
