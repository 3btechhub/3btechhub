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
  const icon = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  icon.setAttribute("viewBox", "0 0 24 24");
  icon.setAttribute("aria-hidden", "true");
  icon.classList.add("app-icon");
  const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
  path.setAttribute("d", "M3 10.8 12 3l9 7.8M5.5 9.2V21h13V9.2M9.5 21v-7h5v7");
  path.setAttribute("fill", "none");
  path.setAttribute("stroke", "currentColor");
  path.setAttribute("stroke-width", "1.8");
  path.setAttribute("stroke-linecap", "round");
  path.setAttribute("stroke-linejoin", "round");
  icon.append(path);
  button.append(icon);
  button.addEventListener("click", () => {
    document.dispatchEvent(new CustomEvent("app-route-request", {
      detail: { url: "./page/home/home.html", title: "Home" }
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

function registerPageMetadata() {
  const pages = [
    { name: "Home", url: "./page/home/home.html" },
    { name: "Account", url: "./page/account/account.html" }
  ];

  for (const page of pages) {
    const source = document.createElement("div");
    source.hidden = true;
    source.dataset.pageName = page.name;
    source.dataset.pageUrl = page.url;
    document.body.append(source);
  }
}

function getPageMetadata() {
  return [...document.querySelectorAll("[data-page-name][data-page-url]")].map((source) => ({
    name: source.dataset.pageName,
    url: source.dataset.pageUrl
  }));
}

async function startApplication() {
  try {
    initializeRouter({ outlet: "#app-page-outlet" });
    registerPageMetadata();

    // Load the two Areas in order and wait for each Area's HTML and CSS.
    await loadArea("./area/header/header.js", areaHosts.header);
    await loadArea("./area/footer/footer.js", areaHosts.footer);

    // Create each five-cell Slot component in order.
    const headerSlots = await createSlot(areaHosts.header, "header");
    const footerSlots = await createSlot(areaHosts.footer, "footer");

    // Load each component sequentially so every ready event is observed.
    await mountComponent(
      "./component/document-title/document-title.js",
      "document-title",
      headerSlots,
      "slot-2",
      (element) => element.setAttribute("slot-span", "3")
    );

    await mountComponent(
      "./component/brand-logo/brand-logo.js",
      "brand-logo",
      headerSlots,
      "slot-1",
      (element) => {
        element.setAttribute("alt", "3B TECH HUB");
        element.setAttribute("fallback", "3B");
        element.setAttribute("size", "var(--app-logo-size)");
      }
    );

    const notification = await mountComponent(
      "./component/notification/notification.js",
      "app-notification",
      headerSlots,
      "slot-5",
      (element) => element.setAttribute("label", "Notifications")
    );

    createHomeControl(footerSlots);

    const brandTitle = await mountComponent(
      "./component/brand-title/brand-title.js",
      "brand-title",
      footerSlots,
      "slot-2",
      (element) => element.setAttribute("slot-span", "3")
    );
    brandTitle.textContent = "3B TECH HUB";

    // Mount the reusable Page Card Component in the Root page outlet.
    await createComponent(
      "./component/page-card/page-card.js",
      "page-card",
      document.querySelector("#app-page-outlet")
    );

    const navigation = await mountComponent(
      "./component/navigation/navigation.js",
      "app-navigation",
      footerSlots,
      "slot-5",
      (element) => element.setAttribute("label", "Open navigation")
    );

    // Build the menu from the same Page metadata consumed by Page Card.
    for (const page of getPageMetadata()) {
      const item = document.createElement("button");
      item.type = "button";
      item.textContent = page.name;
      item.dataset.navigationUrl = page.url;
      item.dataset.navigationTitle = page.name;
      navigation.append(item);
    }

    navigation.addEventListener("navigation-select", (event) => {
      const item = event.detail?.item;
      const url = item?.dataset.navigationUrl;
      if (!url) return;
      document.dispatchEvent(new CustomEvent("app-route-request", {
        detail: { url, title: item.dataset.navigationTitle }
      }));
    });

    // Notification and Navigation panels are mutually exclusive.
    navigation.addEventListener("navigation-open", () => notification.close());
    notification.addEventListener("notification-open", () => navigation.close());

    // Reveal the complete Root only after Areas, Slots and Components are ready.
    document.querySelector("#app-root").dataset.ready = "true";
  } catch (error) {
    console.error("Application startup failed:", error);
    document.querySelector("#app-root")?.setAttribute("data-startup-error", "true");
  }
}

startApplication();