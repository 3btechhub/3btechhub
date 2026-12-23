(() => {
  const frames = document.querySelectorAll(".area-frame");
  frames.forEach((frame) => {
    const markLoaded = () => frame.dataset.loaded = "true";
    frame.addEventListener("load", markLoaded);
    frame.addEventListener("error", () => frame.dataset.loaded = "false");
  });
  document.documentElement.dataset.app = "ready";
})();
