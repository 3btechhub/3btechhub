class AppFooterArea extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
  }

  async connectedCallback() {
    if (this.shadowRoot.childNodes.length) return;

    const [markup, stylesheet] = await Promise.all([
      fetch(new URL("./footer.html", import.meta.url)).then((response) => {
        if (!response.ok) throw new Error("Unable to load Footer markup.");
        return response.text();
      }),
      Promise.resolve(new URL("./footer.css", import.meta.url).href)
    ]);

    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = stylesheet;
    this.shadowRoot.append(link);
    this.shadowRoot.insertAdjacentHTML("beforeend", markup);
  }
}

customElements.define("app-footer-area", AppFooterArea);