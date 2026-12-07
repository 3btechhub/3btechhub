/* Region selection controller. */
(() => {
  const regions = ["global", "bangladesh", "saudi-arabia"];
  document.addEventListener("change", (event) => {
    const selector = event.target.closest("[data-region-selector]");
    if (!selector || !regions.includes(selector.value)) return;
    document.documentElement.dataset.region = selector.value;
  });
})();
