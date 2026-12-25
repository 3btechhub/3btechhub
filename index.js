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
      cleanup();
      resolve();
    };
    const onError = (event) => {
      cleanup();
      reject(event.detail?.error ?? new Error("Area failed to load."));
    };
    const cleanup = () => {
      document.removeEventListener("app-area-loaded", onReady);
      host.removeEventListener("app-area-error", onError);
    };

    document.addEventListener("app-area-loaded", onReady);
    host.addEventListener("app-area-error", onError, { once: true });
  });
}

async function loadArea(modulePath, host) {
  const ready = waitForArea(host);
  await import(modulePath);
  await ready;
}

function reveal(element) {
  element.dataset.visible = "true";
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return Promise.resolve();

  return new Promise((resolve) => {
    let finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      element.removeEventListener("transitionend", onEnd);
      clearTimeout(fallback);
      resolve();
    };
    const onEnd = (event) => {
      if (event.target === element && event.propertyName === "opacity") finish();
    };
    const fallback = setTimeout(finish, 520);
    element.addEventListener("transitionend", onEnd);
  });
}

async function loadAreas() {
  // Load all foundational Areas concurrently, then reveal them together.
  await Promise.all([
    loadArea("./area/main/main.js", areaHosts.main),
    loadArea("./area/header/header.js", areaHosts.header),
    loadArea("./area/footer/footer.js", areaHosts.footer)
  ]);

  // Keep the application root hidden until every Area and stylesheet is ready.
  areaHosts.main.dataset.ready = "true";
  await Promise.all([
    reveal(areaHosts.main),
    reveal(areaHosts.header),
    reveal(areaHosts.footer)
  ]);
}

function waitForComponent(element) {
  if (element.dataset.ready === "true") return Promise.resolve();

  return new Promise((resolve, reject) => {
    const onReady = (event) => {
      if (event.detail?.element !== element) return;
      cleanup();
      resolve();
    };
    const onError = (event) => {
      cleanup();
      reject(event.detail?.error ?? new Error("Component failed to load."));
    };
    const cleanup = () => {
      document.removeEventListener("app-component-ready", onReady);
      element.removeEventListener("app-component-error", onError);
    };

    document.addEventListener("app-component-ready", onReady);
    element.addEventListener("app-component-error", onError, { once: true });
  });
}

async function createComponent(modulePath, tagName, parent, configure) {
  await import(modulePath);
  const element = document.createElement(tagName);
  configure?.(element);
  const ready = waitForComponent(element);
  parent.append(element);
  await ready;
  await reveal(element);
  return element;
}

async function loadComponents() {
  // Create and initialize all Components concurrently after Areas are ready.
  await Promise.all([
    createComponent("./component/slot/slot.js", "app-slot", areaHosts.header,
      (element) => element.setAttribute("aria-label", "Header Slot Component")),

    createComponent("./component/slot/slot.js", "app-slot", areaHosts.footer,
      (element) => element.setAttribute("aria-label", "Footer Slot Component")),

    createComponent("./component/document-title/document-title.js", "document-title", areaHosts.main,
      (element) => { element.slot = "document-title"; })
  ]);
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
