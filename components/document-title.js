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
    this.style.margin = "0 auto";
    this.style.padding = "1rem 0";
  }
}

if (!customElements.get("document-title")) {
  customElements.define("document-title", DocumentTitle);
}
