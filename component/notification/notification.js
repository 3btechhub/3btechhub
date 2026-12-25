class AppNotification extends HTMLElement {
  constructor() { super(); this.attachShadow({ mode: "open" }); this.onOutside = this.onOutside.bind(this); }
  async connectedCallback() {
    if (this.shadowRoot.childNodes.length) return;
    try {
      const markup = await fetch(new URL("./notification.html", import.meta.url)).then(r => { if (!r.ok) throw new Error("Unable to load Notification markup."); return r.text(); });
      const template = document.createElement("template"); template.innerHTML = markup;
      const style = document.createElement("link"); style.rel = "stylesheet"; style.href = new URL("./notification.css", import.meta.url).href;
      await new Promise((resolve, reject) => { style.onload = resolve; style.onerror = reject; this.shadowRoot.append(style); });
      this.shadowRoot.append(template.content.cloneNode(true));
      this.button = this.shadowRoot.querySelector("button"); this.panel = this.shadowRoot.querySelector(".panel"); this.count = this.shadowRoot.querySelector(".count");
      this.button.addEventListener("click", () => this.toggle());
      this.syncCount();
      this.observer = new MutationObserver(() => this.syncCount()); this.observer.observe(this, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ["count"] });
      document.addEventListener("pointerdown", this.onOutside);
      this.dataset.ready = "true"; document.dispatchEvent(new CustomEvent("app-component-ready", { detail: { element: this } }));
    } catch (error) { console.error("Notification failed:", error); this.dispatchEvent(new CustomEvent("app-component-error", { detail: { error } })); }
  }
  disconnectedCallback() { document.removeEventListener("pointerdown", this.onOutside); this.observer?.disconnect(); }
  syncCount() { if (!this.count) return; const value = this.getAttribute("count"); this.count.textContent = value || ""; this.count.hidden = !value || value === "0"; }
  toggle(force) { const open = force ?? this.panel.hidden; this.panel.hidden = !open; this.button.setAttribute("aria-expanded", String(open)); }
  onOutside(event) { if (!event.composedPath().includes(this)) this.toggle(false); }
}
if (!customElements.get("app-notification")) customElements.define("app-notification", AppNotification);