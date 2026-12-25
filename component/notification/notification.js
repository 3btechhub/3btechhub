class AppNotification extends HTMLElement {
  static get observedAttributes() { return ["count", "label", "open"]; }

  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this.onOutside = this.onOutside.bind(this);
    this.onKeydown = this.onKeydown.bind(this);
  }

  async connectedCallback() {
    if (!this.initialized) await this.initialize();
    if (!this.initialized || !this.isConnected) return;
    document.addEventListener("pointerdown", this.onOutside);
    document.addEventListener("keydown", this.onKeydown);
    this.syncAttributes();
  }

  async initialize() {
    try {
      const response = await fetch(new URL("./notification.html", import.meta.url));
      if (!response.ok) throw new Error("Unable to load Notification markup.");
      const template = document.createElement("template");
      template.innerHTML = await response.text();

      const style = document.createElement("link");
      style.rel = "stylesheet";
      style.href = new URL("./notification.css", import.meta.url).href;
      await new Promise((resolve, reject) => {
        style.onload = resolve;
        style.onerror = () => reject(new Error("Unable to load Notification styles."));
        this.shadowRoot.append(style);
      });

      this.shadowRoot.append(template.content.cloneNode(true));
      this.button = this.shadowRoot.querySelector(".trigger");
      this.panel = this.shadowRoot.querySelector(".panel");
      this.countNode = this.shadowRoot.querySelector(".count");
      this.button.addEventListener("click", () => this.toggle());
      this.initialized = true;
      this.dataset.ready = "true";
      this.dispatchEvent(new CustomEvent("app-component-ready", {
        bubbles: true, composed: true, detail: { component: "notification", element: this }
      }));
    } catch (error) {
      this.dispatchEvent(new CustomEvent("app-component-error", {
        bubbles: true, composed: true, detail: { component: "notification", error }
      }));
      console.error("Notification failed:", error);
    }
  }

  disconnectedCallback() {
    document.removeEventListener("pointerdown", this.onOutside);
    document.removeEventListener("keydown", this.onKeydown);
  }

  attributeChangedCallback() {
    if (this.initialized) this.syncAttributes();
  }

  syncAttributes() {
    if (!this.initialized) return;
    const count = this.getAttribute("count");
    this.countNode.textContent = count || "";
    this.countNode.hidden = !count || count === "0";
    this.button.setAttribute("aria-label", this.getAttribute("label") || "Notifications");
    this.setOpen(this.hasAttribute("open"), false);
  }

  setOpen(open, reflect = true) {
    if (!this.initialized) return;
    const changed = this.panel.hidden === open;
    this.panel.hidden = !open;
    this.button.setAttribute("aria-expanded", String(open));
    if (reflect) {
      if (open && !this.hasAttribute("open")) this.setAttribute("open", "");
      if (!open && this.hasAttribute("open")) this.removeAttribute("open");
    }
    if (changed) this.dispatchEvent(new CustomEvent(open ? "notification-open" : "notification-close", {
      bubbles: true, composed: true, detail: { element: this }
    }));
  }

  open() { this.setOpen(true); }
  close() { this.setOpen(false); }
  toggle() { this.setOpen(this.panel.hidden); }

  onOutside(event) {
    if (!event.composedPath().includes(this)) this.close();
  }

  onKeydown(event) {
    if (event.key === "Escape" && !this.panel.hidden) {
      this.close();
      this.button.focus();
    }
  }
}

if (!customElements.get("app-notification")) customElements.define("app-notification", AppNotification);