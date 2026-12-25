class BrandLogo extends HTMLElement {
  constructor() { super(); this.attachShadow({ mode: "open" }); }
  async connectedCallback() {
    if (this.shadowRoot.childNodes.length) return;
    try {
      const markup = await fetch(new URL("./brand-logo.html", import.meta.url)).then(r => { if (!r.ok) throw new Error("Unable to load Brand Logo markup."); return r.text(); });
      const template = document.createElement("template"); template.innerHTML = markup;
      const style = document.createElement("link"); style.rel = "stylesheet"; style.href = new URL("./brand-logo.css", import.meta.url).href;
      await new Promise((resolve, reject) => { style.onload = resolve; style.onerror = reject; this.shadowRoot.append(style); });
      this.shadowRoot.append(template.content.cloneNode(true));
      this.image = this.shadowRoot.querySelector("img");
      this.syncAttributes();
      this.observer = new MutationObserver(() => this.syncAttributes());
      this.observer.observe(this, { attributes: true, attributeFilter: ["src", "alt"] });
      this.dataset.ready = "true";
      document.dispatchEvent(new CustomEvent("app-component-ready", { detail: { element: this } }));
    } catch (error) { console.error("Brand Logo failed:", error); this.dispatchEvent(new CustomEvent("app-component-error", { detail: { error } })); }
  }
  disconnectedCallback() { this.observer?.disconnect(); }
  syncAttributes() { if (!this.image) return; this.image.src = this.getAttribute("src") || ""; this.image.alt = this.getAttribute("alt") || ""; }
}
if (!customElements.get("brand-logo")) customElements.define("brand-logo", BrandLogo);