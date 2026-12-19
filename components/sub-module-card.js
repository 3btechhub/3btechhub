class SubModuleCard extends HTMLElement {
  async connectedCallback() {
    if (this.initialized) return;
    this.initialized = true;

    const selectedModule = new URLSearchParams(location.search).get("module");
    if (!selectedModule) return;

    try {
      const response = await fetch("../../config/modules.json");
      if (!response.ok) throw new Error("Unable to load module data");
      const data = await response.json();
      const module = data.modules.find(item => item.name === selectedModule);
      if (!module) return;

      document.title = module.name;

      const grid = document.createElement("div");
      grid.className = "module-grid";
      grid.setAttribute("aria-label", "Sub Modules");

      for (const name of module.sub_modules) {
        if (typeof name !== "string" || !name.trim()) continue;

        const card = document.createElement("button");
        card.type = "button";
        card.className = "module-card";
        card.addEventListener("click", () => {
          window.location.assign(`../../layouts/sub-module/?submodule=${encodeURIComponent(name)}`);
        });

        const title = document.createElement("h2");
        title.className = "module-card-title";
        title.textContent = name;

        card.append(title);
        grid.append(card);
      }

      this.replaceChildren(grid);
    } catch (error) {
      console.error("Unable to render Sub Module cards:", error);
    }
  }
}

if (!customElements.get("sub-module-card")) {
  customElements.define("sub-module-card", SubModuleCard);
}
