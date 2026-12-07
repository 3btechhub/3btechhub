/* Language selection controller. */
(() => {
  const languages = ["english", "bangla", "arabic"];
  document.addEventListener("change", (event) => {
    const selector = event.target.closest("[data-language-selector]");
    if (!selector || !languages.includes(selector.value)) return;
    document.documentElement.lang = selector.value === "bangla" ? "bn" : selector.value === "arabic" ? "ar" : "en";
    document.documentElement.dir = selector.value === "arabic" ? "rtl" : "ltr";
  });
})();
