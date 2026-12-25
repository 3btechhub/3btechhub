import { initializeRouter } from "./function/route/route.js";

const areaHosts = {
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

async function loadAreas() {
  await Promise.all([
    loadArea("./area/header/header.js", areaHosts.header),
    loadArea("./area/footer/footer.js", areaHosts.footer)
  ]);
  document.querySelector("#app-root").dataset.ready = "true";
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
  return element;
}

async function createSlot(area, layout) {
  return createComponent(
    "./component/slot/slot.js",
    "app-slot",
    area,
    (element) => {
      element.setAttribute("layout", layout);
      element.setAttribute("aria-label", layout === "header" ? "Header Slots" : "Footer Slots");
    }
  );
}

function createHomeControl(slotHost) {
  const button = document.createElement("button");
  button.id = "home-control";
  button.type = "button";
  button.slot = "slot-1";
  button.setAttribute("aria-label", "Home");
  button.title = "Home";
  button.textContent = "⌂";
  button.addEventListener("click", () => {
    document.dispatchEvent(new CustomEvent("app-home-request", {
      detail: { page: "home" }
    }));
  });
  slotHost.append(button);
}

async function mountComponent(modulePath, tagName, slotHost, slotName, configure) {
  return createComponent(modulePath, tagName, slotHost, (element) => {
    element.slot = slotName;
    configure?.(element);
  });
}

async function loadHeaderContent(slotHost) {
  await Promise.all([
    mountComponent("./component/brand-logo/brand-logo.js", "brand-logo", slotHost, "slot-1", (element) => {
      element.setAttribute("alt", "3B TECH HUB");
      element.setAttribute("fallback", "3B");
      element.setAttribute("size", "2.25rem");
    }),
    mountComponent("./component/document-title/document-title.js", "document-title", slotHost, "slot-2"),
    mountComponent("./component/notification/notification.js", "app-notification", slotHost, "slot-5", (element) => {
      element.setAttribute("label", "Notifications");
    })
  ]);
}

async function loadFooterContent(slotHost) {
  createHomeControl(slotHost);
  await Promise.all([
    mountComponent("./component/brand-title/brand-title.js", "brand-title", slotHost, "slot-2")
      .then((element) => { element.textContent = "3B TECH HUB"; }),
    mountComponent("./component/navigation/navigation.js", "app-navigation", slotHost, "slot-5", (element) => {
      element.setAttribute("label", "Open navigation");
    })
  ]);
}

async function startApplication() {
  try {
    initializeRouter({ outlet: "#app-page-outlet" });
    await loadAreas();
    const [headerSlots, footerSlots] = await Promise.all([
      createSlot(areaHosts.header, "header"),
      createSlot(areaHosts.footer, "footer")
    ]);
    await Promise.all([
      loadHeaderContent(headerSlots),
      loadFooterContent(footerSlots)
    ]);
  } catch (error) {
    console.error("Application startup failed:", error);
  }
}

startApplication();