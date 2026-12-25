import { createElement, useSyncExternalStore } from "react";
import Dashboard from "../views/Dashboard.jsx";
import Overview from "../views/Overview.jsx";
import ListView from "../views/List.jsx";
import DetailView from "../views/Detail.jsx";
import SignIn from "../views/Sign-In.jsx";
import SignUp from "../views/Sign-Up.jsx";
import Profile from "../views/Profile.jsx";
import DocumentTitle from "../components/Document-Title.jsx";
import { getViewByPath } from "../data/Pages.js";
import { useAuth } from "../auth/Auth.jsx";

const components = {
  "Dashboard.jsx": Dashboard,
  "Overview.jsx": Overview,
  "List.jsx": ListView,
  "Detail.jsx": DetailView,
  "Sign-In.jsx": SignIn,
  "Sign-Up.jsx": SignUp,
  "Profile.jsx": Profile,
};

function getRoute() {
  if (typeof window === "undefined") return "/";
  return window.location.hash.replace(/^#/, "") || "/";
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

export default function Route() {
  const path = useRoute().replace(/\/+$/, "") || "/";
  const { role, loading } = useAuth();
  const view = getViewByPath(path) ??
    (path === "/account" ? getViewByPath("/account/signin") : null) ??
    getViewByPath("/");

  const ActiveView = components[view.component];

  if (loading) {
    return createElement("div", { role: "status", "aria-live": "polite" }, "Loading access...");
  }

  if (!view.accessPermission.includes(role)) {
    return createElement(
      "div",
      { role: "alert", "data-access-denied": "true" },
      createElement(DocumentTitle, { viewName: view.name }),
      createElement("p", null, "Access denied. Your account role cannot open this page.")
    );
  }

  return createElement(
    "div",
    null,
    createElement(DocumentTitle, { viewName: view.name }),
    createElement(ActiveView)
  );
}
