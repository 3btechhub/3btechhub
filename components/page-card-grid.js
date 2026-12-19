class PageCardGrid extends HTMLElement {
  async connectedCallback() {
    const pageName = this.dataset.pageName || "Root";
    this.classList.add("component-card-grid");
    this.replaceChildren();

    // Page Card is assigned to Root. It lists Main Pages only; Layout records
    // are not stored in page_catalog and Root never links to itself.
    if (pageName !== "Root") return;

    const apiUrl = new URL("/rest/v1/page_catalog", "https://sburxeuxkrilbfppxylm.supabase.co");
    apiUrl.search = new URLSearchParams({
      select: "name,route,sort_order",
      type: "eq.Page",
      is_root: "eq.false",
      order: "sort_order.asc"
    }).toString();

    try {
      const response = await fetch(apiUrl, {
        method: "GET",
        cache: "no-store",
        headers: {
          apikey: "sb_publishable_lqGGahZ0ST267jqsI3Zelg_477szacT",
          Authorization: "Bearer sb_publishable_lqGGahZ0ST267jqsI3Zelg_477szacT",
          Accept: "application/json"
        }
      });
      if (!response.ok) throw new Error("Unable to load Main Pages from the page catalog.");

      const pages = await response.json();
      for (const page of pages) {
        if (!page.name || !page.route) continue;

        const card = document.createElement("button");
        card.type = "button";
        card.className = "component-card";
        card.dataset.pageTarget = page.name;
        card.setAttribute("aria-label", page.name);

        const title = document.createElement("span");
        title.dataset.element = "Title Display";
        title.textContent = page.name;
        card.append(title);

        card.addEventListener("click", () => {
          const base = new URL(".", import.meta.url);
          window.location.assign(new URL("../../" + page.route.replace(/^\//, ""), base).href);
        });
        this.append(card);
      }
    } catch (error) {
      this.dataset.loadError = "true";
      console.error(error);
    }
  }
}

if (!customElements.get("page-card-grid")) {
  customElements.define("page-card-grid", PageCardGrid);
}
