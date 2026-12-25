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
    const fallback = setTimeout(finish, 360);
    element.addEventListener("transitionend", onEnd);
  });
}

async function loadAreas() {
  await loadArea("./area/main/main.js", areaHosts.main);
  areaHosts.main.dataset.ready = "true";
  await reveal(areaHosts.main);

  await loadArea("./area/header/header.js", areaHosts.header);
  await reveal(areaHosts.header);

  await loadArea("./area/footer/footer.js", areaHosts.footer);
  await reveal(areaHosts.footer);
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
  await createComponent("./component/slot/slot.js", "app-slot", areaHosts.header,
    (element) => element.setAttribute("aria-label", "Header Slot Component"));

  await createComponent("./component/slot/slot.js", "app-slot", areaHosts.footer,
    (element) => element.setAttribute("aria-label", "Footer Slot Component"));

  await createComponent("./component/document-title/document-title.js", "document-title", areaHosts.main,
    (element) => { element.slot = "document-title"; });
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
