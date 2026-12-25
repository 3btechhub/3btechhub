class BrandTitle extends HTMLElement {
  constructor() { super(); this.attachShadow({ mode: "open" }); }
  async connectedCallback() {
    if (this.shadowRoot.childNodes.length) return;
    try {
      const markup = await fetch(new URL("./brand-title.html", import.meta.url)).then(r => { if (!r.ok) throw new Error("Unable to load Brand Title markup."); return r.text(); });
      const template = document.createElement("template"); template.innerHTML = markup;
      const style = document.createElement("link"); style.rel = "stylesheet"; style.href = new URL("./brand-title.css", import.meta.url).href;
      await new Promise((resolve, reject) => { style.onload = resolve; style.onerror = reject; this.shadowRoot.append(style); });
      this.shadowRoot.append(template.content.cloneNode(true));
      this.dataset.ready = "true";
      document.dispatchEvent(new CustomEvent("app-component-ready", { detail: { element: this } }));
    } catch (error) { console.error("Brand Title failed:", error); this.dispatchEvent(new CustomEvent("app-component-error", { detail: { error } })); }
  }
}
if (!customElements.get("brand-title")) customElements.define("brand-title", BrandTitle);