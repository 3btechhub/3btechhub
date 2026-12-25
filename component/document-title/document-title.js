const templateUrl = new URL("./document-title.html", import.meta.url);
const styleUrl = new URL("./document-title.css", import.meta.url);

class DocumentTitle extends HTMLElement {
  async connectedCallback() {
    if (this.shadowRoot) return;

    const root = this.attachShadow({ mode: "open" });
    const style = document.createElement("link");
    style.rel = "stylesheet";
    style.href = styleUrl.href;
    root.append(style);

    try {
      const response = await fetch(templateUrl);
      if (!response.ok) throw new Error(`Unable to load document title template: ${response.status}`);
      root.insertAdjacentHTML("beforeend", await response.text());
      this.updateTitle();

      this.titleObserver = new MutationObserver(() => this.updateTitle());
      this.titleObserver.observe(document.head, {
        subtree: true,
        childList: true,
        characterData: true
      });
    } catch (error) {
      console.error(error);
    }
  }

  disconnectedCallback() {
    this.titleObserver?.disconnect();
  }

  updateTitle() {
    const heading = this.shadowRoot?.querySelector(".document-title");
    if (heading) heading.textContent = document.title;
  }
}

if (!customElements.get("document-title")) {
  customElements.define("document-title", DocumentTitle);
}
