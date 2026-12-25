import { createElement, useSyncExternalStore } from "react";
import Dashboard from "../views/Dashboard.jsx";
import Overview from "../views/Overview.jsx";
import ListView from "../views/List-View.jsx";
import DetailView from "../views/Detail-View.jsx";
import SignIn from "../views/SignIn.jsx";
import SignUp from "../views/SignUp.jsx";
import Profile from "../views/Profile.jsx";
import DocumentTitle from "../components/Document-Title.jsx";

const routes = {
  "/": {
    title: "Dashboard",
    component: Dashboard,
  },
  "/home": {
    title: "Overview",
    component: Overview,
  },
  "/home/overview": {
    title: "Overview",
    component: Overview,
  },
  "/home/list": {
    title: "List View",
    component: ListView,
  },
  "/home/detail": {
    title: "Detail View",
    component: DetailView,
  },
  "/account": {
    title: "Sign In",
    component: SignIn,
  },
  "/account/signin": {
    title: "Sign In",
    component: SignIn,
  },
  "/account/signup": {
    title: "Sign Up",
    component: SignUp,
  },
  "/account/profile": {
    title: "Profile",
    component: Profile,
  },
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

/**
 * Central route controller.
 * Selects the active page view directly from the current URL.
 */
export default function Route() {
  const path = useRoute().replace(/\/+$/, "") || "/";
  const activeRoute =
    routes[path] ||
    (path.startsWith("/account/") ? routes["/account"] : routes["/"]);
  const ActiveView = activeRoute.component;

  return createElement(
    "div",
    null,
    createElement(DocumentTitle, { viewName: activeRoute.title }),
    createElement(ActiveView)
  );
}
