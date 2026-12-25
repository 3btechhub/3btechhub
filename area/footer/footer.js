class AppFooterArea extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
  }

  async connectedCallback() {
    if (this.shadowRoot.childNodes.length) return;

    try {
      const markup = await fetch(new URL("./footer.html", import.meta.url)).then((response) => {
        if (!response.ok) throw new Error("Unable to load Footer markup.");
        return response.text();
      });

      const template = document.createElement("template");
      template.innerHTML = markup;
      const link = document.createElement("link");
      link.rel = "stylesheet";
      link.href = new URL("./footer.css", import.meta.url).href;
      await new Promise((resolve, reject) => {
        link.onload = resolve;
        link.onerror = () => reject(new Error("Unable to load Footer stylesheet."));
        this.shadowRoot.append(link);
      });

      this.shadowRoot.append(template.content.cloneNode(true));
      this.dataset.ready = "true";
      this.dataset.areaLoaded = "true";
      document.dispatchEvent(new CustomEvent("app-area-loaded", { detail: { element: this } }));
    } catch (error) {
      console.error("Footer Area failed:", error);
      this.dispatchEvent(new CustomEvent("app-area-error", { detail: { error } }));
    }
  }
}

if (!customElements.get("app-footer-area")) {
  customElements.define("app-footer-area", AppFooterArea);
}
