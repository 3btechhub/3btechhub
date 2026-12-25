const styleUrl = new URL("./document-title.css", import.meta.url);

class DocumentTitle extends HTMLElement {
  connectedCallback() {
    if (this.shadowRoot) {
      this.updateTitle();
      return;
    }

    const root = this.attachShadow({ mode: "open" });
    const style = document.createElement("link");
    style.rel = "stylesheet";
    style.href = styleUrl.href;
    const heading = document.createElement("h1");
    heading.className = "document-title";
    heading.setAttribute("part", "heading");
    root.append(style, heading);
    this.updateTitle();
    document.dispatchEvent(new CustomEvent("app-part-ready", { detail: { type: "component" } }));

    this.titleObserver = new MutationObserver(() => this.updateTitle());
    this.titleObserver.observe(document.head, {
      subtree: true,
      childList: true,
      characterData: true
    });
  }

  disconnectedCallback() {
    this.titleObserver?.disconnect();
  }

  updateTitle() {
    const heading = this.shadowRoot?.querySelector(".document-title");
    if (heading) heading.textContent = document.title.trim() || "3B TECH HUB";
  }
}

if (!customElements.get("document-title")) {
  customElements.define("document-title", DocumentTitle);
}
