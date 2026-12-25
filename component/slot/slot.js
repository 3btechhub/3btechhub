class AppSlot extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
  }

  async connectedCallback() {
    if (this.shadowRoot.childNodes.length) return;

    try {
      const [markup, stylesheet] = await Promise.all([
        fetch(new URL("./slot.html", import.meta.url)).then((response) => {
          if (!response.ok) throw new Error("Unable to load Slot markup.");
          return response.text();
        }),
        Promise.resolve(new URL("./slot.css", import.meta.url).href)
      ]);

      const template = document.createElement("template");
      template.innerHTML = markup;
      const link = document.createElement("link");
      link.rel = "stylesheet";
      link.href = stylesheet;
      this.shadowRoot.append(link, template.content.cloneNode(true));
      this.dataset.ready = "true";
      document.dispatchEvent(new CustomEvent("app-part-ready", { detail: { type: "component" } }));
    } catch (error) {
      console.error("Slot Component failed:", error);
    }
  }
}

if (!customElements.get("app-slot")) {
  customElements.define("app-slot", AppSlot);
}
