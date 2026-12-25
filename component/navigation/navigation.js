class AppNavigation extends HTMLElement {
  constructor() { super(); this.attachShadow({ mode: "open" }); this.onOutside = this.onOutside.bind(this); }
  async connectedCallback() {
    if (this.shadowRoot.childNodes.length) return;
    try {
      const markup = await fetch(new URL("./navigation.html", import.meta.url)).then(r => { if (!r.ok) throw new Error("Unable to load Navigation markup."); return r.text(); });
      const template = document.createElement("template"); template.innerHTML = markup;
      const style = document.createElement("link"); style.rel = "stylesheet"; style.href = new URL("./navigation.css", import.meta.url).href;
      await new Promise((resolve, reject) => { style.onload = resolve; style.onerror = reject; this.shadowRoot.append(style); });
      this.shadowRoot.append(template.content.cloneNode(true));
      this.button = this.shadowRoot.querySelector("button"); this.panel = this.shadowRoot.querySelector(".panel");
      this.button.addEventListener("click", () => this.toggle());
      this.panel.addEventListener("click", event => { if (event.target.closest("button")) this.toggle(false); });
      document.addEventListener("pointerdown", this.onOutside);
      this.dataset.ready = "true"; document.dispatchEvent(new CustomEvent("app-component-ready", { detail: { element: this } }));
    } catch (error) { console.error("Navigation failed:", error); this.dispatchEvent(new CustomEvent("app-component-error", { detail: { error } })); }
  }
  disconnectedCallback() { document.removeEventListener("pointerdown", this.onOutside); }
  toggle(force) { const open = force ?? this.panel.hidden; this.panel.hidden = !open; this.button.setAttribute("aria-expanded", String(open)); }
  onOutside(event) { if (!event.composedPath().includes(this)) this.toggle(false); }
}
if (!customElements.get("app-navigation")) customElements.define("app-navigation", AppNavigation);