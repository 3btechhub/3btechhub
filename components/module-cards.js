class ModuleCardGrid extends HTMLElement {
  connectedCallback() {
    if (this.initialized) return;
    this.initialized = true;
    this.renderModules();
  }

  async renderModules() {
    try {
      const response = await fetch("./config/modules.json");
      if (!response.ok) throw new Error("Unable to load module data");
      const data = await response.json();
      this.replaceChildren(this.gridMarkup(data.modules, "module"));
    } catch (error) { console.error("Unable to render Module Grid:", error); }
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
          ? "layouts/module/?module=" + encodeURIComponent(name)
          : "../../layouts/sub-module/?submodule=" + encodeURIComponent(name);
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
    try {
      const selected = new URLSearchParams(location.search).get("module");
      const response = await fetch("../../config/modules.json");
      if (!response.ok) throw new Error("Unable to load module data");
      const data = await response.json();
      const module = data.modules.find(item => item.name === selected);
      if (module) this.replaceChildren(this.gridMarkup(module.sub_modules, "submodule"));
    } catch (error) { console.error("Unable to render Sub Module Grid:", error); }
  }
}

class ModuleTitleDisplay extends HTMLElement {
  async connectedCallback() {
    const selected = new URLSearchParams(location.search).get("module");
    if (!selected) return;
    try {
      const response = await fetch("../../config/modules.json");
      if (!response.ok) throw new Error("Unable to load module data");
      const data = await response.json();
      const module = data.modules.find(item => item.name === selected);
      if (!module) return;
      const title = document.createElement("h1");
      title.textContent = module.name;
      this.replaceChildren(title);
    } catch (error) { console.error("Unable to render Module Title:", error); }
  }
}

class SubModuleTitleDisplay extends HTMLElement {
  async connectedCallback() {
    const selected = new URLSearchParams(location.search).get("submodule");
    if (!selected) return;
    try {
      const response = await fetch("../../config/modules.json");
      if (!response.ok) throw new Error("Unable to load module data");
      const data = await response.json();
      const exists = data.modules.some(module => module.sub_modules.includes(selected));
      if (!exists) return;
      const title = document.createElement("h1");
      title.textContent = selected;
      this.replaceChildren(title);
    } catch (error) { console.error("Unable to render Sub Module Title:", error); }
  }
}

if (!customElements.get("module-title-display")) customElements.define("module-title-display", ModuleTitleDisplay);
if (!customElements.get("sub-module-title-display")) customElements.define("sub-module-title-display", SubModuleTitleDisplay);
if (!customElements.get("module-card-grid")) customElements.define("module-card-grid", ModuleCardGrid);
if (!customElements.get("sub-module-card-grid")) customElements.define("sub-module-card-grid", SubModuleCardGrid);
