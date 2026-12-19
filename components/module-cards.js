class ModuleCardGrid extends HTMLElement {
  connectedCallback() {
    if (this.initialized) return;
    this.initialized = true;
    this.renderModules();
  }

  async renderModules() {
    const response = await fetch("./config/modules.json");
    const data = await response.json();
    this.innerHTML = this.gridMarkup(data.modules, "module");
  }

  gridMarkup(items, mode) {
    const grid = document.createElement("div");
    grid.className = "module-grid";
    grid.setAttribute("aria-label", mode === "module" ? "Modules" : "Sub Modules");

    for (const item of items) {
      const card = document.createElement("a");
      card.className = "module-card";
      card.href = mode === "module"
        ? `layouts/module/?module=${encodeURIComponent(item.name)}`
        : `../../layouts/sub-module/?submodule=${encodeURIComponent(item)}`;

      const title = document.createElement("h2");
      title.className = "module-card-title";
      title.textContent = mode === "module" ? item.name : item;
      card.append(title);
      grid.append(card);
    }
    return grid;
  }
}

class SubModuleCardGrid extends ModuleCardGrid {
  async connectedCallback() {
    if (this.initialized) return;
    this.initialized = true;
    const selected = new URLSearchParams(location.search).get("module");
    const response = await fetch("../../config/modules.json");
    const data = await response.json();
    const module = data.modules.find(item => item.name === selected);
    const title = document.querySelector("module-title");
    if (title) title.textContent = module ? module.name : "";
    this.innerHTML = "";
    if (module) this.append(this.gridMarkup(module.sub_modules, "submodule"));
  }
}

if (!customElements.get("module-card-grid")) customElements.define("module-card-grid", ModuleCardGrid);
if (!customElements.get("sub-module-card-grid")) customElements.define("sub-module-card-grid", SubModuleCardGrid);
