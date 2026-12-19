class PageCardGrid extends HTMLElement {
  async connectedCallback() {
    const pageName = this.dataset.pageName || "Root";
    const script = [...document.scripts].find(item =>
      new URL(item.src, location.href).pathname.endsWith("/components/page-card-grid.js")
    );
    const base = script
      ? new URL(script.src, location.href).pathname.slice(0, -"components/page-card-grid.js".length)
      : "/";
    this.classList.add("component-card-grid");
    this.replaceChildren();

    try {
      const response = await fetch(base + "config/page-layouts.json", { cache: "no-cache" });
      if (!response.ok) throw new Error("Unable to load the Page & Layout catalog.");
      const catalog = await response.json();
      const records = Array.isArray(catalog.pageAndLayouts) ? catalog.pageAndLayouts : [];
      const current = records.find(item => item.name === pageName);
      const childNames = pageName === "Root"
        ? records.filter(item => item.type === "Page" && item.name !== "Root").map(item => item.name)
        : (current?.children || []);

      for (const name of childNames) {
        const item = records.find(record => record.name === name);
        if (!item) continue;
        const route = item.type === "Page"
          ? "pages/" + this.slug(item.name) + "/index.html"
          : "layouts/" + this.slug(item.parent?.[0] || "") + "/" + this.slug(item.name) + "/index.html";
        const card = document.createElement("button");
        card.type = "button";
        card.className = "component-card";
        card.dataset.pageTarget = item.name;
        card.textContent = item.name;
        card.addEventListener("click", () => window.location.assign(base + route));
        this.append(card);
      }
    } catch (error) {
      this.dataset.loadError = "true";
      console.error(error);
    }
  }

  slug(value) {
    return String(value).toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  }
}

if (!customElements.get("page-card-grid")) {
  customElements.define("page-card-grid", PageCardGrid);
}
