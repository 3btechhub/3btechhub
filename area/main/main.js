import "../../component/document-title/document-title.js";

class AppMainArea extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
  }

  async connectedCallback() {
    if (this.shadowRoot.childNodes.length) return;

    await customElements.whenDefined("document-title");
    const [markup, stylesheet] = await Promise.all([
      fetch(new URL("./main.html", import.meta.url)).then((response) => {
        if (!response.ok) throw new Error("Unable to load Main markup.");
        return response.text();
      }),
      Promise.resolve(new URL("./main.css", import.meta.url).href)
    ]);

    const template = document.createElement("template");
    template.innerHTML = markup;
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = stylesheet;
    this.shadowRoot.append(link, template.content.cloneNode(true));
    document.dispatchEvent(new CustomEvent("app-part-ready", { detail: { type: "area" } }));
  }
}

if (!customElements.get("app-main-area")) {
  customElements.define("app-main-area", AppMainArea);
}
