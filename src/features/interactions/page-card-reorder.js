const STORAGE_KEY = "3btechhub.root-page-card-order";
const DEFAULT_ORDER = ["home-page","account-page","content-page","media-page","preference-page","administration-page","settings-page"];
let currentManager = null;
let currentGrid = null;
let activeCard = null;
let startX = 0;
let startY = 0;
let holdTimer = null;
let dragging = false;
let editMode = false;
let snapshotOrder = [];
let suppressClick = false;
let globalListenersBound = false;

function readOrder() {
  try {
    const value = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(value) ? value.filter(item => DEFAULT_ORDER.includes(item)) : [];
  } catch { return []; }
}

function getDomOrder(grid) {
  return [...grid.querySelectorAll(".page-card")].map(card => card.dataset.pageCard);
}

function applyOrder(grid, order) {
  if (!grid) return;
  const cards = new Map([...grid.querySelectorAll(".page-card")].map(card => [card.dataset.pageCard, card]));
  order.forEach(identity => { const card = cards.get(identity); if (card) grid.appendChild(card); });
  cards.forEach((card, identity) => { if (!order.includes(identity)) grid.appendChild(card); });
}

export function orderPageCards(pageRows) {
  const byIdentity = new Map(pageRows.map(row => [row.page, row]));
  const defaults = DEFAULT_ORDER.map(identity => byIdentity.get(identity)).filter(Boolean);
  const saved = readOrder();
  if (!saved.length) return defaults;
  const rank = new Map(saved.map((identity, index) => [identity, index]));
  return [...defaults].sort((a, b) =>
    (rank.get(a.page) ?? Number.MAX_SAFE_INTEGER) - (rank.get(b.page) ?? Number.MAX_SAFE_INTEGER)
  );
}

function setEditMode(enabled) {
  editMode = enabled;
  currentManager?.classList.toggle("is-editing", enabled);
  const controls = currentManager?.querySelector(".page-card-actions");
  if (controls) controls.hidden = !enabled;
  if (!enabled) {
    currentGrid?.querySelectorAll(".page-card").forEach(card => card.classList.remove("is-reordering"));
    activeCard = null;
    dragging = false;
  }
}

function finishPointer() {
  if (holdTimer) window.clearTimeout(holdTimer);
  holdTimer = null;
  if (dragging) {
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
    if (!editMode) {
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
    const before = (event.clientY - rect.top) / Math.max(rect.height, 1) < .5;
    currentGrid.insertBefore(activeCard, before ? target : target.nextSibling);
  }, { passive: false });

  document.addEventListener("pointerup", finishPointer);
  document.addEventListener("pointercancel", finishPointer);
}

export function bindPageCardReordering(app) {
  const manager = app.querySelector(".page-card-manager");
  const grid = manager?.querySelector(".page-card-grid");
  if (!manager || !grid) return;
  currentManager = manager;
  currentGrid = grid;
  bindGlobalPointerEvents();
  if (manager.dataset.reorderBound === "true") return;
  manager.dataset.reorderBound = "true";

  grid.addEventListener("pointerdown", event => {
    const card = event.target.closest(".page-card");
    if (!card || event.button !== 0) return;
    activeCard = card;
    startX = event.clientX;
    startY = event.clientY;

    if (editMode) return;

    if (holdTimer) window.clearTimeout(holdTimer);
    holdTimer = window.setTimeout(() => {
      if (!activeCard || !currentGrid) return;
      snapshotOrder = getDomOrder(currentGrid);
      setEditMode(true);
      dragging = true;
      activeCard.classList.add("is-reordering");
      suppressClick = true;
    }, 3000);
  });

  manager.addEventListener("click", event => {
    const action = event.target.closest("[data-reorder-action]")?.dataset.reorderAction;
    if (action) {
      event.preventDefault();
      event.stopPropagation();
      if (action === "save") {
        try { localStorage.setItem(STORAGE_KEY, JSON.stringify(getDomOrder(currentGrid))); } catch {}
        setEditMode(false);
      } else if (action === "cancel") {
        applyOrder(currentGrid, snapshotOrder);
        setEditMode(false);
      } else if (action === "reset") {
        applyOrder(currentGrid, DEFAULT_ORDER);
      }
      return;
    }
    if (editMode) {
      event.preventDefault();
      event.stopPropagation();
      return;
    }
    if (suppressClick) {
      event.preventDefault();
      event.stopPropagation();
    }
  }, true);

  manager.addEventListener("touchmove", event => {
    if (editMode) event.preventDefault();
  }, { passive: false });

  manager.addEventListener("contextmenu", event => {
    if (editMode) event.preventDefault();
  });
}
