/**
 * Vanilla JavaScript hash router.
 * Keeps the existing URL contract: routes are stored after the # character.
 */

const listeners = new Set();

function emitRouteChange() {
  const route = getRoute();
  for (const listener of listeners) listener(route);
}

if (typeof window !== "undefined") {
  window.addEventListener("hashchange", emitRouteChange);
  window.addEventListener("popstate", emitRouteChange);
}

export function getRoute() {
  if (typeof window === "undefined") return "/";
  return window.location.hash.replace(/^#/, "") || "/";
}

export function getPath() {
  return getRoute().split("?")[0].replace(/\/+$/, "") || "/";
}

export function subscribeRoute(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function navigate(path, { replace = false } = {}) {
  if (typeof window === "undefined") return;
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const nextHash = `#${normalizedPath}`;

  if (window.location.hash === nextHash) return;

  if (replace) {
    window.location.replace(nextHash);
  } else {
    window.location.hash = normalizedPath;
  }
}

export function getQueryParams() {
  const route = getRoute();
  const query = route.includes("?") ? route.slice(route.indexOf("?") + 1) : "";
  return new URLSearchParams(query);
}
