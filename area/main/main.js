class AppMainArea extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
  }

  async connectedCallback() {
    if (this.shadowRoot.childNodes.length) return;

    try {
      const markup = await fetch(new URL("./main.html", import.meta.url)).then((response) => {
        if (!response.ok) throw new Error("Unable to load Main markup.");
        return response.text();
      });

      const template = document.createElement("template");
      template.innerHTML = markup;
      const link = document.createElement("link");
      link.rel = "stylesheet";
      link.href = new URL("./main.css", import.meta.url).href;
      await new Promise((resolve, reject) => {
        link.onload = resolve;
        link.onerror = () => reject(new Error("Unable to load Main stylesheet."));
        this.shadowRoot.append(link);
      });

      this.shadowRoot.append(template.content.cloneNode(true));
      this.dataset.areaLoaded = "true";
      document.dispatchEvent(new CustomEvent("app-area-loaded", { detail: { element: this } }));
    } catch (error) {
      console.error("Main Area failed:", error);
      this.dispatchEvent(new CustomEvent("app-area-error", { detail: { error } }));
    }
  }
}

if (!customElements.get("app-main-area")) {
  customElements.define("app-main-area", AppMainArea);
}
