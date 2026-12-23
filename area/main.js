(() => {
  const area = document.getElementById("main-area");
  const content = document.getElementById("page-content");
  if (!area || !content) return;

  let requestId = 0;
  async function renderPage(page) {
    const safePage = /^[a-zA-Z0-9_-]+$/.test(page) ? page : "root";
    const thisRequest = ++requestId;
    area.dataset.currentPage = safePage;
    area.scrollTop = 0;

    try {
      const response = await fetch(`../pages/${encodeURIComponent(safePage)}.html`, { cache: "no-cache" });
      if (!response.ok) throw new Error(`Page ${safePage} returned ${response.status}`);
      const html = await response.text();
      if (thisRequest !== requestId) return;
      content.innerHTML = html;
      area.dataset.pageState = "loaded";
      area.dispatchEvent(new CustomEvent("3b:page-rendered", { detail: { page: safePage } }));
    } catch (error) {
      if (thisRequest !== requestId) return;
      content.replaceChildren();
      area.dataset.pageState = "empty";
      area.dispatchEvent(new CustomEvent("3b:page-empty", { detail: { page: safePage } }));
    }
  }

  window.addEventListener("message", (event) => {
    if (event.origin !== window.location.origin) return;
    if (event.data?.type === "3b:page-change" && typeof event.data.page === "string") {
      renderPage(event.data.page);
    }
  });

  area.dataset.areaReady = "true";
  renderPage("root");
})();
