class DocumentTitle extends HTMLElement {
  connectedCallback() {
    this.setAttribute("role", "heading");
    this.setAttribute("aria-level", "1");
    this.render();

    this.titleObserver = new MutationObserver(() => this.render());
    const title = document.querySelector("title");
    if (title) {
      this.titleObserver.observe(title, {
        childList: true,
        characterData: true,
        subtree: true
      });
    }

    this.headObserver = new MutationObserver(() => this.observeTitle());
    this.headObserver.observe(document.head, { childList: true, subtree: true });
  }

  disconnectedCallback() {
    this.titleObserver?.disconnect();
    this.headObserver?.disconnect();
  }

  observeTitle() {
    const title = document.querySelector("title");
    if (title && this.titleObserver && !this.titleObserver.takeRecords().length) {
      this.titleObserver.disconnect();
      this.titleObserver.observe(title, {
        childList: true,
        characterData: true,
        subtree: true
      });
    }
    this.render();
  }

  render() {
    const pageName = document.title.trim();
    this.textContent = pageName;
    this.style.display = "block";
    this.style.width = "100%";
    this.style.boxSizing = "border-box";
    this.style.textAlign = "center";
    this.style.margin = "0 0 var(--style-space-4)";
    this.style.padding = "var(--style-space-3) var(--style-space-4) 0";
    this.style.fontSize = "clamp(1.125rem, 3.5vw, 1.5rem)";
    this.style.lineHeight = "1.2";
    this.style.overflowWrap = "anywhere";
  }
}

if (!customElements.get("document-title")) {
  customElements.define("document-title", DocumentTitle);
}
