class DocumentTitle extends HTMLElement {
  connectedCallback() {
    this.setAttribute("role", "heading");
    this.setAttribute("aria-level", "1");
    this.render();
    this.titleObserver = new MutationObserver(() => this.render());
    const title = document.querySelector("title");
    if (title) this.titleObserver.observe(title, {childList:true,characterData:true,subtree:true});
  }
  disconnectedCallback() { this.titleObserver?.disconnect(); }
  render() {
    const display = this.querySelector('[data-element="Title Display"]') || document.createElement("span");
    display.setAttribute("data-element","Title Display");
    display.textContent = document.title.trim();
    if (!display.parentNode) this.replaceChildren(display);
    this.style.display="block";
    this.style.width="100%";
    this.style.boxSizing="border-box";
    this.style.textAlign="center";
    this.style.margin="0 0 var(--style-space-4)";
    this.style.padding="var(--style-space-3) var(--style-space-4) 0";
    this.style.fontSize="clamp(1.125rem, 3.5vw, 1.5rem)";
    this.style.lineHeight="1.2";
    this.style.overflowWrap="anywhere";
  }
}
if (!customElements.get("document-title")) customElements.define("document-title",DocumentTitle);
