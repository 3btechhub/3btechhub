class AppNavigation extends HTMLElement {
  static get observedAttributes() { return ["label", "open"]; }

  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this.onOutside = this.onOutside.bind(this);
    this.onKeydown = this.onKeydown.bind(this);
    this.onPanelClick = this.onPanelClick.bind(this);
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
      const response = await fetch(new URL("./navigation.html", import.meta.url));
      if (!response.ok) throw new Error("Unable to load Navigation markup.");
      const template = document.createElement("template");
      template.innerHTML = await response.text();

      const style = document.createElement("link");
      style.rel = "stylesheet";
      style.href = new URL("./navigation.css", import.meta.url).href;
      await new Promise((resolve, reject) => {
        style.onload = resolve;
        style.onerror = () => reject(new Error("Unable to load Navigation styles."));
        this.shadowRoot.append(style);
      });

      this.shadowRoot.append(template.content.cloneNode(true));
      this.button = this.shadowRoot.querySelector(".trigger");
      this.panel = this.shadowRoot.querySelector(".panel");
      this.button.addEventListener("click", () => this.toggle());
      this.panel.addEventListener("click", this.onPanelClick);
      this.initialized = true;
      this.dataset.ready = "true";
      this.dispatchEvent(new CustomEvent("app-component-ready", {
        bubbles: true, composed: true, detail: { component: "navigation", element: this }
      }));
    } catch (error) {
      this.dispatchEvent(new CustomEvent("app-component-error", {
        bubbles: true, composed: true, detail: { component: "navigation", error }
      }));
      console.error("Navigation failed:", error);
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
    this.button.setAttribute("aria-label", this.getAttribute("label") || "Open navigation");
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
    if (changed) this.dispatchEvent(new CustomEvent(open ? "navigation-open" : "navigation-close", {
      bubbles: true, composed: true, detail: { element: this }
    }));
  }

  open() { this.setOpen(true); }
  close() { this.setOpen(false); }
  toggle() { this.setOpen(this.panel.hidden); }

  onPanelClick(event) {
    const action = event.composedPath().find(node =>
      node instanceof Element && node.matches("button, [role='menuitem'], [data-navigation-action]")
    );
    if (!action) return;
    this.dispatchEvent(new CustomEvent("navigation-select", {
      bubbles: true, composed: true, detail: { item: action, originalEvent: event }
    }));
    this.close();
  }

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

if (!customElements.get("app-navigation")) customElements.define("app-navigation", AppNavigation);