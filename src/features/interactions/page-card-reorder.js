const STORAGE_KEY = "3btechhub.root-page-card-order";
let currentGrid = null;
let activeCard = null;
let startX = 0;
let startY = 0;
let holdTimer = null;
let dragging = false;
let suppressClick = false;
let pointerType = "mouse";
let globalListenersBound = false;

function readOrder() {
  try {
    const value = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(value) ? value.filter(item => typeof item === "string") : [];
  } catch {
    return [];
  }
}

export function orderPageCards(pageRows) {
  const saved = readOrder();
  if (!saved.length) return pageRows;
  const rank = new Map(saved.map((page, index) => [page, index]));
  return [...pageRows].sort((a, b) =>
    (rank.get(a.page) ?? Number.MAX_SAFE_INTEGER) -
    (rank.get(b.page) ?? Number.MAX_SAFE_INTEGER)
  );
}

function finishDrag() {
  if (holdTimer) window.clearTimeout(holdTimer);
  holdTimer = null;
  if (dragging && currentGrid) {
    const order = [...currentGrid.querySelectorAll(".page-card")].map(card => card.dataset.pageCard);
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(order)); } catch {}
    activeCard?.classList.remove("is-reordering");
    suppressClick = true;
    window.setTimeout(() => { suppressClick = false; }, 0);
  }
  activeCard = null;
  dragging = false;
}

function bindGlobalPointerEvents() {
  if (globalListenersBound) return;
  globalListenersBound = true;

  document.addEventListener("pointermove", event => {
    if (!activeCard || !currentGrid) return;
    const dx = event.clientX - startX;
    const dy = event.clientY - startY;
    if (pointerType === "touch" && !dragging) {
      if (Math.hypot(dx, dy) > 10) {
        if (holdTimer) window.clearTimeout(holdTimer);
        holdTimer = null;
        activeCard = null;
      }
      return;
    }
    if (!dragging && Math.hypot(dx, dy) < 7) return;
    if (!dragging) {
      dragging = true;
      activeCard.classList.add("is-reordering");
    }
    event.preventDefault();
    const target = document.elementFromPoint(event.clientX, event.clientY)?.closest(".page-card");
    if (!target || target === activeCard || !currentGrid.contains(target)) return;
    const rect = target.getBoundingClientRect();
    const before = (event.clientY - rect.top) / rect.height < .5;
    currentGrid.insertBefore(activeCard, before ? target : target.nextSibling);
  }, { passive: false });

  document.addEventListener("pointerup", finishDrag);
  document.addEventListener("pointercancel", finishDrag);
}

export function bindPageCardReordering(app) {
  const grid = app.querySelector(".page-card-grid");
  if (!grid) return;
  currentGrid = grid;
  bindGlobalPointerEvents();
  if (grid.dataset.reorderBound === "true") return;
  grid.dataset.reorderBound = "true";

  grid.addEventListener("pointerdown", event => {
    const card = event.target.closest(".page-card");
    if (!card || event.button !== 0) return;
    activeCard = card;
    pointerType = event.pointerType || "mouse";
    startX = event.clientX;
    startY = event.clientY;
    if (pointerType === "touch") {
      holdTimer = window.setTimeout(() => {
        if (activeCard) {
          dragging = true;
          activeCard.classList.add("is-reordering");
        }
      }, 420);
    }
  });

  grid.addEventListener("click", event => {
    if (!suppressClick) return;
    event.preventDefault();
    event.stopPropagation();
  }, true);
}
