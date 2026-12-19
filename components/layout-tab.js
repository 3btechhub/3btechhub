class LayoutTab extends HTMLElement {
  async connectedCallback() {
    if (this.dataset.initialized === "true") return;
    this.dataset.initialized = "true";

    const pageName = this.dataset.pageName;
    if (!pageName) {
      this.hidden = true;
      return;
    }

    try {
      const configUrl = new URL("../config/page-layouts.json", import.meta.url);
      const response = await fetch(configUrl, { cache: "no-store" });
      if (!response.ok) throw new Error("Unable to load Page & Layout configuration.");

      const config = await response.json();
      const layouts = (config.pageAndLayouts || [])
        .filter((item) => item.type === "Layout" && (item.parent || []).includes(pageName));

      if (layouts.length === 0) {
        this.hidden = true;
        return;
      }

      const currentLayout = document.querySelector("main[data-page-layout]")?.dataset.pageLayout || "";
      this.classList.add("component-layout-tab");
      this.setAttribute("role", "tablist");
      this.setAttribute("aria-label", `${pageName} layouts`);
      this.replaceChildren();

      const appRoot = new URL("../", import.meta.url);
      for (const layout of layouts) {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "component-layout-tab-button";
        button.setAttribute("role", "tab");
        button.setAttribute("aria-selected", String(currentLayout === layout.name));
        button.tabIndex = currentLayout === layout.name ? 0 : -1;
        button.textContent = layout.name;

        if (currentLayout === layout.name) button.classList.add("is-active");

        button.addEventListener("click", () => {
          const pageSlug = pageName.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
          const layoutSlug = layout.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
          const target = new URL(`layouts/${pageSlug}/${layoutSlug}/index.html`, appRoot);
          window.location.assign(target.href);
        });

        button.addEventListener("keydown", (event) => {
          if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
          event.preventDefault();
          const buttons = [...this.querySelectorAll('[role="tab"]')];
          const index = buttons.indexOf(button);
          const offset = event.key === "ArrowRight" ? 1 : -1;
          buttons[(index + offset + buttons.length) % buttons.length].focus();
        });

        this.append(button);
      }
    } catch (error) {
      this.dataset.loadError = "true";
      console.error(error);
      this.hidden = true;
    }
  }
}

if (!customElements.get("layout-tab")) {
  customElements.define("layout-tab", LayoutTab);
}
