class SubModuleTitle extends HTMLElement {
  async connectedCallback() {
    const selected = new URLSearchParams(location.search).get("submodule");
    if (!selected) return;
    const response = await fetch("../../config/modules.json");
    const data = await response.json();
    const exists = data.modules.some(module => module.sub_modules.includes(selected));
    if (!exists) return;
    const heading = document.createElement("h1");
    heading.textContent = selected;
    this.replaceChildren(heading);
  }
}
if (!customElements.get("sub-module-title")) customElements.define("sub-module-title", SubModuleTitle);
