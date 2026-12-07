/* Theme selection controller. Theme stylesheets are defined separately. */
(() => {
  const themes = ["classic", "modern", "future"];
  document.addEventListener("change", (event) => {
    const selector = event.target.closest("[data-theme-selector]");
    if (!selector || !themes.includes(selector.value)) return;
    document.documentElement.dataset.theme = selector.value;
  });
})();
