(() => {
  const mainFrame = document.getElementById("main-frame");
  const frames = document.querySelectorAll(".area-frame");

  frames.forEach((frame) => {
    frame.addEventListener("load", () => {
      frame.dataset.loaded = "true";
      if (frame === mainFrame) sendCurrentPage();
    });
    frame.addEventListener("error", () => { frame.dataset.loaded = "false"; });
  });

  function currentPage() {
    const raw = window.location.hash.replace(/^#\\/?/, "").trim();
    const page = raw || "root";
    return /^[a-zA-Z0-9_-]+$/.test(page) ? page : "root";
  }

  function sendCurrentPage() {
    if (!mainFrame.contentWindow) return;
    mainFrame.contentWindow.postMessage({ type: "3b:page-change", page: currentPage() }, window.location.origin);
  }

  window.addEventListener("hashchange", sendCurrentPage);
  document.documentElement.dataset.app = "ready";
  window.addEventListener("load", sendCurrentPage, { once: true });
})();
