(() => {
  const supportedThemes = ["light", "dark"];
  const applyTheme = (theme) => {
    const selected = supportedThemes.includes(theme) ? theme : "light";
    document.documentElement.dataset.theme = selected;
    return selected;
  };
  const savedTheme = localStorage.getItem("3b-theme") || "light";
  applyTheme(savedTheme);
  window.ThreeBTheme = {
    get: () => document.documentElement.dataset.theme || "light",
    set: (theme) => {
      const selected = applyTheme(theme);
      localStorage.setItem("3b-theme", selected);
      return selected;
    }
  };
})();
