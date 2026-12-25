class AppFooterArea extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
  }

  async connectedCallback() {
    if (this.shadowRoot.childNodes.length) return;

    try {
      const [markup, stylesheet] = await Promise.all([
        fetch(new URL("./footer.html", import.meta.url)).then((response) => {
          if (!response.ok) throw new Error("Unable to load Footer markup.");
          return response.text();
        }),
        Promise.resolve(new URL("./footer.css", import.meta.url).href)
      ]);

      const template = document.createElement("template");
      template.innerHTML = markup;
      const link = document.createElement("link");
      link.rel = "stylesheet";
      link.href = stylesheet;
      this.shadowRoot.append(link, template.content.cloneNode(true));
      this.dataset.ready = "true";
      document.dispatchEvent(new CustomEvent("app-part-ready", { detail: { type: "area" } }));
    } catch (error) {
      console.error("Footer Area failed:", error);
    }
  }
}

if (!customElements.get("app-footer-area")) {
  customElements.define("app-footer-area", AppFooterArea);
}
