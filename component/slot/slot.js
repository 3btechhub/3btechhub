class AppSlot extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this.handleSlotChange = () => this.updateSpans();
  }

  async connectedCallback() {
    if (this.shadowRoot.childNodes.length) return;

    try {
      const markup = await fetch(new URL("./slot.html", import.meta.url)).then((response) => {
        if (!response.ok) throw new Error("Unable to load Slot markup.");
        return response.text();
      });

      const template = document.createElement("template");
      template.innerHTML = markup;
      const link = document.createElement("link");
      link.rel = "stylesheet";
      link.href = new URL("./slot.css", import.meta.url).href;
      await new Promise((resolve, reject) => {
        link.onload = resolve;
        link.onerror = () => reject(new Error("Unable to load Slot stylesheet."));
        this.shadowRoot.append(link);
      });

      this.shadowRoot.append(template.content.cloneNode(true));
      this.shadowRoot.querySelectorAll(".slot-cell slot").forEach((slot) => {
        slot.addEventListener("slotchange", this.handleSlotChange);
      });
      this.updateSpans();
      this.dataset.ready = "true";
      document.dispatchEvent(new CustomEvent("app-component-ready", { detail: { element: this } }));
    } catch (error) {
      console.error("Slot Component failed:", error);
      this.dispatchEvent(new CustomEvent("app-component-error", { detail: { error } }));
    }
  }

  updateSpans() {
    const cells = [...this.shadowRoot.querySelectorAll(".slot-cell")];
    const occupied = new Set();

    cells.forEach((cell, index) => {
      cell.hidden = false;
      cell.removeAttribute("aria-hidden");
      cell.style.gridColumn = "";
      cell.removeAttribute("data-merged");

      if (occupied.has(index)) {
        cell.hidden = true;
        cell.setAttribute("aria-hidden", "true");
        cell.dataset.merged = "true";
        return;
      }

      const slot = cell.querySelector("slot");
      const assigned = slot?.assignedElements({ flatten: true }) || [];
      const owner = assigned[0];
      const requested = Number.parseInt(owner?.getAttribute("slot-span") || "1", 10);
      const span = Number.isFinite(requested) ? Math.min(5 - index, Math.max(1, requested)) : 1;

      if (span > 1) {
        cell.style.gridColumn = `span ${span}`;
        for (let offset = 1; offset < span; offset += 1) {
          occupied.add(index + offset);
        }
      }
    });
  }
}

if (!customElements.get("app-slot")) {
  customElements.define("app-slot", AppSlot);
}
