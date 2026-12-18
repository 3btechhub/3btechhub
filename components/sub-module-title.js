class SubModuleTitle extends HTMLElement {
  async connectedCallback() {
    const params = new URLSearchParams(location.search);
    const selected = params.get("submodule");
    if (!selected) {
      this.textContent = "";
      return;
    }

    const response = await fetch("../../config/structure.json");
    const nodes = JSON.parse(await response.text());
    const node = nodes.find(item => item.name === selected && item.enabled);
    const heading = document.createElement("h1");
    heading.textContent = node ? node.name.replace(/ Module$/, "") : "";
    this.replaceChildren(heading);
  }
}

if (!customElements.get("sub-module-title")) {
  customElements.define("sub-module-title", SubModuleTitle);
}
