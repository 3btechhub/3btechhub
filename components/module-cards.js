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
    } catch (error) {
      console.error("Unable to render Module Grid:", error);
    }
  }

  gridMarkup(items, mode) {
    const isModule = mode === "module";
    const grid = document.createElement("div");
    grid.className = "module-grid";
    grid.setAttribute("aria-label", isModule ? "Modules" : "Sub Modules");

    for (const item of items) {
      const name = isModule ? item.name : item;
      const card = document.createElement(isModule ? "button" : "div");
      card.className = "module-card";
      if (isModule) {
        card.type = "button";
        card.addEventListener("click", () => {
          const destination = "./layouts/maintenance/?module=" + encodeURIComponent(name);
          window.location.assign(destination);
        });
      } else {
        card.classList.add("is-static");
      }

      const title = document.createElement(isModule ? "module-title-display" : "span");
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
    } catch (error) {
      console.error("Unable to render Sub Module Grid:", error);
    }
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
    } catch (error) {
      console.error("Unable to render Module Title:", error);
    }
  }
}

if (!customElements.get("module-title-display")) customElements.define("module-title-display", ModuleTitleDisplay);
if (!customElements.get("module-card-grid")) customElements.define("module-card-grid", ModuleCardGrid);
if (!customElements.get("sub-module-card-grid")) customElements.define("sub-module-card-grid", SubModuleCardGrid);
