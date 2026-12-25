const ROUTE_EVENT = "app-route-request";
const ROUTE_CHANGED_EVENT = "app-route-changed";
const ROUTE_ERROR_EVENT = "app-route-error";

let activeOutlet = null;
let navigationSequence = 0;
let initialized = false;

function resolveRouteUrl(value) {
  const target = new URL(value, window.location.href);
  if (!["http:", "https:"].includes(target.protocol) || target.origin !== window.location.origin) {
    throw new TypeError("Route URL must use HTTP(S) and the current origin.");
  }
  return target;
}

function emitRouteError(url, error) {
  document.dispatchEvent(new CustomEvent(ROUTE_ERROR_EVENT, {
    detail: { url: String(url), error }
  }));
}

async function loadRoute(url, options = {}) {
  if (!activeOutlet) throw new Error("Router has not been initialized.");

  const target = resolveRouteUrl(url);
  const sequence = ++navigationSequence;
  const response = await fetch(target.href, {
    headers: { "X-Requested-With": "SPA-Router" }
  });

  if (!response.ok) throw new Error(`Route request failed: ${response.status} ${response.statusText}`);
  const html = await response.text();
  const parsed = new DOMParser().parseFromString(html, "text/html");

  const fragment = document.createDocumentFragment();
  for (const node of [...parsed.body.childNodes]) {
    if (node.nodeName !== "SCRIPT") fragment.append(document.importNode(node, true));
  }

  const styles = [...parsed.head.querySelectorAll('link[rel="stylesheet"][href]')]
    .map((link) => new URL(link.getAttribute("href"), target.href).href);

  if (sequence !== navigationSequence) return false;

  document.head.querySelectorAll("link[data-route-stylesheet]").forEach((link) => link.remove());

  for (const href of styles) {
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = href;
    link.dataset.routeStylesheet = "true";
    document.head.append(link);
    await new Promise((resolve, reject) => {
      link.onload = resolve;
      link.onerror = () => reject(new Error(`Unable to load route stylesheet: ${href}`));
    });
    if (sequence !== navigationSequence) return false;
  }

  activeOutlet.replaceChildren(fragment);

  const moduleScripts = [
    ...parsed.head.querySelectorAll('script[type="module"][src]'),
    ...parsed.body.querySelectorAll('script[type="module"][src]')
  ];
  for (const script of moduleScripts) {
    const src = new URL(script.getAttribute("src"), target.href).href;
    await import(src);
    if (sequence !== navigationSequence) return false;
  }

  document.title = options.title || parsed.title || document.title;

  if (options.history !== false) {
    const method = options.replace ? "replaceState" : "pushState";
    window.history[method]({ route: target.href }, "", target.href);
  }

  document.dispatchEvent(new CustomEvent(ROUTE_CHANGED_EVENT, {
    detail: { url: target.href, title: document.title }
  }));
  return true;
}

export async function route(url, options = {}) {
  try {
    return await loadRoute(url, options);
  } catch (error) {
    emitRouteError(url, error);
    console.error("SPA route failed:", error);
    return false;
  }
}

export function initializeRouter({ outlet = "[data-router-outlet]" } = {}) {
  const element = typeof outlet === "string" ? document.querySelector(outlet) : outlet;
  if (!element) throw new Error("Router outlet element was not found.");

  activeOutlet = element;
  if (initialized) return { route, outlet: activeOutlet };

  document.addEventListener(ROUTE_EVENT, (event) => {
    const { url, ...options } = event.detail || {};
    if (url) route(url, options);
  });

  window.addEventListener("popstate", () => {
    route(window.location.href, { history: false });
  });

  initialized = true;
  return { route, outlet: activeOutlet };
}

export function getRouteOutlet() {
  return activeOutlet;
}
