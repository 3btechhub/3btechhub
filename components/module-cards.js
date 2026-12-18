class ModuleCardGrid extends HTMLElement {
  connectedCallback() {
    if (this.initialized) return;
    this.initialized = true;
    this.innerHTML = `
      <div class="module-grid" aria-label="Modules">
        <article class="module-card"><h2 class="module-card-title">Structure</h2></article>
        <article class="module-card"><h2 class="module-card-title">Interface</h2></article>
      </div>
    `;
  }
}

if (!customElements.get("module-card-grid")) {
  customElements.define("module-card-grid", ModuleCardGrid);
}
