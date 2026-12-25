const areaHosts = {
  main: document.querySelector("app-main-area"),
  header: document.querySelector("app-header-area"),
  footer: document.querySelector("app-footer-area")
};

function waitForArea(host) {
  if (host.dataset.areaLoaded === "true") return Promise.resolve();

  return new Promise((resolve, reject) => {
    const onReady = (event) => {
      if (event.detail?.element !== host) return;
      document.removeEventListener("app-area-loaded", onReady);
      resolve();
    };

    document.addEventListener("app-area-loaded", onReady);
    host.addEventListener("app-area-error", (event) => {
      document.removeEventListener("app-area-loaded", onReady);
      reject(event.detail?.error ?? new Error("Area failed to load."));
    }, { once: true });
  });
}

async function loadAreas() {
  await Promise.all([
    import("./area/main/main.js"),
    import("./area/header/header.js"),
    import("./area/footer/footer.js")
  ]);

  await Promise.all(Object.values(areaHosts).map(waitForArea));

  // Reveal the application root only after all foundational Areas and styles are ready.
  areaHosts.main.dataset.ready = "true";
}

async function loadComponents() {
  await Promise.all([
    import("./component/slot/slot.js"),
    import("./component/document-title/document-title.js")
  ]);

  const headerSlot = document.createElement("app-slot");
  headerSlot.setAttribute("aria-label", "Header Slot Component");
  areaHosts.header.append(headerSlot);

  const footerSlot = document.createElement("app-slot");
  footerSlot.setAttribute("aria-label", "Footer Slot Component");
  areaHosts.footer.append(footerSlot);

  const documentTitle = document.createElement("document-title");
  documentTitle.slot = "document-title";
  areaHosts.main.append(documentTitle);
}

async function startApplication() {
  try {
    await loadAreas();
    await loadComponents();
  } catch (error) {
    console.error("Application startup failed:", error);
  }
}

startApplication();
