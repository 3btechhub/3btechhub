class NameDisplay extends HTMLElement {
  connectedCallback() {
    this.render();
    this.titleObserver = new MutationObserver(() => this.render());
    const title = document.querySelector("title");
    if (title) this.titleObserver.observe(title, { childList: true, characterData: true, subtree: true });
  }

  disconnectedCallback() {
    this.titleObserver?.disconnect();
  }

  render() {
    const pageName = document.title.trim();
    this.textContent = pageName;
  }
}

if (!customElements.get("name-display")) {
  customElements.define("name-display", NameDisplay);
}
