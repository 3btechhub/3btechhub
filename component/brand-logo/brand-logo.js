class BrandLogo extends HTMLElement {
  static get observedAttributes() { return ["src", "alt", "fallback", "size"]; }

  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this.initialized = false;
    this.onImageLoad = this.onImageLoad.bind(this);
    this.onImageError = this.onImageError.bind(this);
  }

  async connectedCallback() {
    if (!this.initialized) await this.initialize();
    if (!this.initialized) return;
    this.image.addEventListener("load", this.onImageLoad);
    this.image.addEventListener("error", this.onImageError);
    if (!this.isConnected) return;
    this.syncAttributes();
  }

  async initialize() {
    try {
      const response = await fetch(new URL("./brand-logo.html", import.meta.url));
      if (!response.ok) throw new Error("Unable to load Brand Logo markup.");
      const template = document.createElement("template");
      template.innerHTML = await response.text();

      const style = document.createElement("link");
      style.rel = "stylesheet";
      style.href = new URL("./brand-logo.css", import.meta.url).href;
      await new Promise((resolve, reject) => {
        style.onload = resolve;
        style.onerror = () => reject(new Error("Unable to load Brand Logo styles."));
        this.shadowRoot.append(style);
      });

      this.shadowRoot.append(template.content.cloneNode(true));
      this.image = this.shadowRoot.querySelector("img");
      this.fallbackNode = this.shadowRoot.querySelector(".fallback");
      this.initialized = true;
      this.dataset.ready = "true";
      this.dispatchEvent(new CustomEvent("app-component-ready", {
        bubbles: true, composed: true, detail: { component: "brand-logo", element: this }
      }));
    } catch (error) {
      this.dispatchEvent(new CustomEvent("app-component-error", {
        bubbles: true, composed: true, detail: { component: "brand-logo", error }
      }));
      console.error("Brand Logo failed:", error);
    }
  }

  attributeChangedCallback() {
    if (this.initialized) this.syncAttributes();
  }

  disconnectedCallback() {
    this.image?.removeEventListener("load", this.onImageLoad);
    this.image?.removeEventListener("error", this.onImageError);
  }

  syncAttributes() {
    if (!this.initialized) return;
    const size = this.getAttribute("size");
    if (size) this.style.setProperty("--brand-logo-size", size);
    else this.style.removeProperty("--brand-logo-size");

    this.image.alt = this.getAttribute("alt") || "";
    const src = this.getAttribute("src");
    if (src) {
      if (this.image.getAttribute("src") !== src) {
        this.image.hidden = false;
        this.fallbackNode.hidden = true;
        this.image.src = src;
      }
    } else {
      this.image.removeAttribute("src");
      this.showFallback();
    }
  }

  showFallback() {
    this.image.hidden = true;
    this.fallbackNode.textContent = this.getAttribute("fallback") || "Logo";
    this.fallbackNode.hidden = false;
  }

  onImageLoad() {
    this.image.hidden = false;
    this.fallbackNode.hidden = true;
    this.dispatchEvent(new CustomEvent("brand-logo-load", {
      bubbles: true, composed: true, detail: { src: this.image.currentSrc || this.image.src }
    }));
  }

  onImageError() {
    this.showFallback();
    this.dispatchEvent(new CustomEvent("brand-logo-error", {
      bubbles: true, composed: true, detail: { src: this.getAttribute("src") }
    }));
  }
}

if (!customElements.get("brand-logo")) customElements.define("brand-logo", BrandLogo);