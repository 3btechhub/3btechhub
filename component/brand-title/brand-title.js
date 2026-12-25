class BrandTitle extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this.initialized = false;
  }

  async connectedCallback() {
    if (this.initialized) return;
    try {
      const response = await fetch(new URL("./brand-title.html", import.meta.url));
      if (!response.ok) throw new Error("Unable to load Brand Title markup.");
      const template = document.createElement("template");
      template.innerHTML = await response.text();

      const style = document.createElement("link");
      style.rel = "stylesheet";
      style.href = new URL("./brand-title.css", import.meta.url).href;
      await new Promise((resolve, reject) => {
        style.onload = resolve;
        style.onerror = () => reject(new Error("Unable to load Brand Title styles."));
        this.shadowRoot.append(style);
      });

      this.shadowRoot.append(template.content.cloneNode(true));
      this.initialized = true;
      this.dataset.ready = "true";
      this.dispatchEvent(new CustomEvent("app-component-ready", {
        bubbles: true, composed: true, detail: { component: "brand-title", element: this }
      }));
    } catch (error) {
      this.dispatchEvent(new CustomEvent("app-component-error", {
        bubbles: true, composed: true, detail: { component: "brand-title", error }
      }));
      console.error("Brand Title failed:", error);
    }
  }
}

if (!customElements.get("brand-title")) customElements.define("brand-title", BrandTitle);