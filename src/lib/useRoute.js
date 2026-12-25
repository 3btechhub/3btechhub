import { useSyncExternalStore } from "react";

function getRoute() {
  if (typeof window === "undefined") return "/";
  const hashPath = window.location.hash.replace(/^#/, "");
  return hashPath || "/";
}

function subscribe(callback) {
  window.addEventListener("hashchange", callback);
  return () => window.removeEventListener("hashchange", callback);
}

export function useRoute() {
  return useSyncExternalStore(subscribe, getRoute, () => "/");
}

export function navigate(path) {
  if (typeof window !== "undefined") {
    window.location.hash = path.startsWith("/") ? path : `/${path}`;
  }
}
