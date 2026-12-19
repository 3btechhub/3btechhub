class ModuleCardGrid extends HTMLElement {
  connectedCallback() {
    if (this.initialized) return;
    this.initialized = true;
    this.renderModules();
  }

  async renderModules() {
    const response = await fetch("./config/modules.json");
    const data = await response.json();
    this.replaceChildren(this.gridMarkup(data.modules, "module"));
  }

  gridMarkup(items, mode) {
    const grid = document.createElement("div");
    grid.className = "module-grid";
    grid.setAttribute("aria-label", mode === "module" ? "Modules" : "Sub Modules");

    for (const item of items) {
      const name = mode === "module" ? item.name : item;
      const card = document.createElement("button");
      card.type = "button";
      card.className = "module-card";
      card.addEventListener("click", () => {
        const destination = mode === "module"
          ? `layouts/module/?module=${encodeURIComponent(name)}`
          : `../../layouts/sub-module/?submodule=${encodeURIComponent(name)}`;
        window.location.assign(destination);
      });

      const title = document.createElement(mode === "module" ? "module-title-display" : "sub-module-title-display");
      title.className = "module-card-title";
      title.textContent = name;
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
    if (module) document.title = module.name;
    if (module) this.replaceChildren(this.gridMarkup(module.sub_modules, "submodule"));
  }
}

if (!customElements.get("module-title-display")) {
  customElements.define("module-title-display", class extends HTMLElement {});
}
if (!customElements.get("sub-module-title-display")) {
  customElements.define("sub-module-title-display", class extends HTMLElement {});
}
if (!customElements.get("module-card-grid")) customElements.define("module-card-grid", ModuleCardGrid);
if (!customElements.get("sub-module-card-grid")) customElements.define("sub-module-card-grid", SubModuleCardGrid);
