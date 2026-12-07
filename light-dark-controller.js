/* Light / Dark switch controller for 3B TECH HUB. */
(() => {
  const key = "3b-tech-hub-color-mode";
  const apply = (mode) => {
    document.documentElement.dataset.colorMode = mode;
    try { localStorage.setItem(key, mode); } catch (_) {}
  };
  let saved = "light";
  try { saved = localStorage.getItem(key) || "light"; } catch (_) {}
  apply(saved);
  document.addEventListener("click", (event) => {
    const control = event.target.closest("[data-color-switch]");
    if (!control) return;
    apply(document.documentElement.dataset.colorMode === "dark" ? "light" : "dark");
  });
})();
