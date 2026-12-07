(() => {
  const regions = ["global", "bangladesh", "saudi-arabia"];
  const applyRegion = (region) => {
    const selected = regions.includes(region) ? region : "global";
    document.documentElement.dataset.region = selected;
    return selected;
  };
  window.ThreeBRegion = {
    get: () => document.documentElement.dataset.region || "global",
    set: (region) => {
      const selected = applyRegion(region);
      localStorage.setItem("3b-region", selected);
      return selected;
    },
    available: () => [...regions]
  };
  applyRegion(localStorage.getItem("3b-region") || "global");
})();
