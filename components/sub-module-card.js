class SubModuleCard extends HTMLElement {
  connectedCallback() {
    if (this.initialized) return;
    this.initialized = true;

    const grid = document.createElement("div");
    grid.className = "module-grid";
    grid.setAttribute("aria-label", "Sub modules");

    let items = [];
    try {
      items = JSON.parse(this.getAttribute("items") || "[]");
    } catch {
      items = [];
    }

    for (const item of items) {
      if (!item || typeof item.title !== "string" || !item.title.trim()) continue;

      const card = document.createElement("article");
      card.className = "module-card";

      const title = document.createElement("h2");
      title.className = "module-card-title";
      title.textContent = item.title;

      card.append(title);
      grid.append(card);
    }

    this.replaceChildren(grid);
  }
}

if (!customElements.get("sub-module-card")) {
  customElements.define("sub-module-card", SubModuleCard);
}
