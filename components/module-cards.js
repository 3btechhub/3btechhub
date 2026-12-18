class ModuleCardGrid extends HTMLElement {
  connectedCallback() {
    if (this.initialized) return;
    this.initialized = true;
    this.renderRootModules();
  }

  async renderRootModules() {
    const response = await fetch("./config/structure.json");
    const nodes = JSON.parse(await response.text());
    const modules = nodes
      .filter(node => node.parent === "Module Area" && node.enabled)
      .sort((a, b) => a.order - b.order);
    this.innerHTML = this.gridMarkup(modules, "module");
  }

  gridMarkup(items, mode) {
    return `<div class="module-grid" aria-label="${mode === "module" ? "Modules" : "Sub modules"}">${items.map(item => {
      const key = encodeURIComponent(item.name);
      const href = mode === "module"
        ? `layouts/module/?module=${key}`
        : `?module=${encodeURIComponent(new URLSearchParams(location.search).get("module") || "")}&submodule=${key}`;
      return `<a class="module-card" href="${href}"><h2 class="module-card-title">${this.escape(item.name.replace(/ Module$/, ""))}</h2></a>`;
    }).join("")}</div>`;
  }

  escape(value) {
    return value.replace(/[&<>"']/g, char => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));
  }
}

class SubModuleCardGrid extends ModuleCardGrid {
  async connectedCallback() {
    if (this.initialized) return;
    this.initialized = true;
    const params = new URLSearchParams(location.search);
    const selected = params.get("module");
    const response = await fetch("../../config/structure.json");
    const nodes = JSON.parse(await response.text());
    const moduleNode = nodes.find(node => node.name === selected && node.enabled);
    const title = document.querySelector('[data-structure-id="Document Title Area"] document-title');
    if (title) title.textContent = moduleNode ? moduleNode.name.replace(/ Module$/, "") : "Module";
    const children = nodes
      .filter(node => node.parent === selected && node.enabled)
      .sort((a, b) => a.order - b.order);
    this.innerHTML = this.gridMarkup(children, "submodule");
  }
}

if (!customElements.get("module-card-grid")) customElements.define("module-card-grid", ModuleCardGrid);
if (!customElements.get("sub-module-card-grid")) customElements.define("sub-module-card-grid", SubModuleCardGrid);
