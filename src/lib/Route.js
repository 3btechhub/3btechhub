import { useSyncExternalStore } from "react";
import Dashboard from "../views/Dashboard.jsx";
import SignIn from "../views/SignIn.jsx";
import SignUp from "../views/SignUp.jsx";
import Profile from "../views/Profile.jsx";
import DocumentTitle from "../components/Document-Title.jsx";

const routes = {
  "/home": {
    title: "Dashboard",
    component: Dashboard,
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
  if (typeof window === "undefined") return "/home";
  return window.location.hash.replace(/^#/, "") || "/home";
}

function subscribe(callback) {
  window.addEventListener("hashchange", callback);
  return () => window.removeEventListener("hashchange", callback);
}

export function useRoute() {
  return useSyncExternalStore(subscribe, getRoute, () => "/home");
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
  const path = useRoute().replace(/\/+$/, "") || "/home";
  const activeRoute =
    routes[path] ||
    (path.startsWith("/account/") ? routes["/account"] : routes["/home"]);
  const ActiveView = activeRoute.component;

  return (
    <>
      <DocumentTitle viewName={activeRoute.title} />
      <ActiveView />
    </>
  );
}
