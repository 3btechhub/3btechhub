class AppSlot extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
  }

  async connectedCallback() {
    if (this.shadowRoot.childNodes.length) return;

    try {
      const markup = await fetch(new URL("./slot.html", import.meta.url)).then((response) => {
        if (!response.ok) throw new Error("Unable to load Slot markup.");
        return response.text();
      });

      const template = document.createElement("template");
      template.innerHTML = markup;
      const link = document.createElement("link");
      link.rel = "stylesheet";
      link.href = new URL("./slot.css", import.meta.url).href;
      await new Promise((resolve, reject) => {
        link.onload = resolve;
        link.onerror = () => reject(new Error("Unable to load Slot stylesheet."));
        this.shadowRoot.append(link);
      });

      this.shadowRoot.append(template.content.cloneNode(true));
      this.dataset.ready = "true";
      document.dispatchEvent(new CustomEvent("app-component-ready", { detail: { element: this } }));
    } catch (error) {
      console.error("Slot Component failed:", error);
      this.dispatchEvent(new CustomEvent("app-component-error", { detail: { error } }));
    }
  }
}

if (!customElements.get("app-slot")) {
  customElements.define("app-slot", AppSlot);
}
