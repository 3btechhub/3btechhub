import { createElement, useEffect, useState, useSyncExternalStore } from "react";
import Dashboard from "../views/Dashboard.jsx";
import Overview from "../views/Overview.jsx";
import HomeService from "../views/Home-Service.jsx";
import HomeProduct from "../views/Home-Product.jsx";
import HomeTechnician from "../views/Home-Technician.jsx";
import HomeWorkshop from "../views/Home-Workshop.jsx";
import HomeGallery from "../views/Home-Gallery.jsx";
import SignIn from "../views/Sign-In.jsx";
import SignUp from "../views/Sign-Up.jsx";
import Profile from "../views/Profile.jsx";
import Brand from "../views/Brand.jsx";
import Notification from "../views/Notification.jsx";
import Navigation from "../views/Navigation.jsx";
import Activity from "../views/Activity.jsx";
import SlotManagement from "../views/Slot-Management.jsx";
import Service from "../views/Service.jsx";
import Product from "../views/Product.jsx";
import Technician from "../views/Technician.jsx";
import Workshop from "../views/Workshop.jsx";
import Image from "../views/Image.jsx";
import Video from "../views/Video.jsx";
import Icon from "../views/Icon.jsx";
import File from "../views/File.jsx";
import Region from "../views/Region.jsx";
import Language from "../views/Language.jsx";
import Theme from "../views/Theme.jsx";
import Color from "../views/Color.jsx";
import User from "../views/User.jsx";
import Role from "../views/Role.jsx";
import Permission from "../views/Permission.jsx";
import DocumentTitle from "../components/Document-Title.jsx";
import Toast from "../components/Toast.jsx";
import RouteSkeleton from "../components/Route-Skeleton.jsx";
import { ACCESS_ROLES, PAGES, getViewByPath } from "../data/Pages.js";
import { useAuth } from "../auth/Auth.jsx";
import { supabase } from "../auth/Database.js";

const components = {
  "Dashboard.jsx": Dashboard,
  "Overview.jsx": Overview,
  "Home-Service.jsx": HomeService,
  "Home-Product.jsx": HomeProduct,
  "Home-Technician.jsx": HomeTechnician,
  "Home-Workshop.jsx": HomeWorkshop,
  "Home-Gallery.jsx": HomeGallery,
  "Sign-In.jsx": SignIn,
  "Sign-Up.jsx": SignUp,
  "Profile.jsx": Profile,
  "Brand.jsx": Brand,
  "Notification.jsx": Notification,
  "Navigation.jsx": Navigation,
  "Activity.jsx": Activity,
  "Slot-Management.jsx": SlotManagement,
  "Service.jsx": Service,
  "Product.jsx": Product,
  "Technician.jsx": Technician,
  "Workshop.jsx": Workshop,
  "Image.jsx": Image,
  "Video.jsx": Video,
  "Icon.jsx": Icon,
  "File.jsx": File,
  "Region.jsx": Region,
  "Language.jsx": Language,
  "Theme.jsx": Theme,
  "Color.jsx": Color,
  "User.jsx": User,
  "Role.jsx": Role,
  "Permission.jsx": Permission,
};

const SIGN_IN_PATH = "/account/signin";
const RETURN_PATH_KEY = "3btechhub:return-after-signin";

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

export function navigate(path, { replace = false } = {}) {
  if (typeof window === "undefined") return;
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const nextHash = `#${normalizedPath}`;

  if (window.location.hash === nextHash) return;

  if (replace) {
    // Replace the current history entry instead of leaving an unwanted
    // intermediate route (for example, a protected page before Sign-In).
    window.location.replace(nextHash);
    return;
  }

  // Normal in-app navigation creates a real browser history entry, so
  // Back and Forward follow the visitor's actual navigation sequence.
  window.location.hash = normalizedPath;
}

export default function Route() {
  const routeValue = useRoute();
  const path = routeValue.split("?")[0].replace(/\/+$/, "") || "/";
  const { user, role, loading } = useAuth();
  const [readyRoute, setReadyRoute] = useState(routeValue);
  const [denied, setDenied] = useState(false);
  const [customPermission, setCustomPermission] = useState(false);
  const [permissionLoading, setPermissionLoading] = useState(false);

  const pageDefaultPaths = {
    "/home": "/home",
    "/account": SIGN_IN_PATH,
    "/settings": "/settings/brand",
    "/content": "/content/service",
    "/media": "/media/image",
    "/preferences": "/preferences/region",
    "/customization": "/customization/theme",
    "/administration": "/administration/user",
  };
  const view = getViewByPath(path) ??
    getViewByPath(pageDefaultPaths[path] || "/");
  const ActiveView = components[view.component];
  const parentId = String(view.parent || "").replace(/\.jsx$/i, "");
  const parentName = parentId === "Root" ? "Root" : (PAGES.find((page) => page.id === parentId)?.name || parentId);
  const isSignInRoute = view.path === SIGN_IN_PATH;
  const allowed = view.accessPermission.includes(role) || customPermission;

  useEffect(() => {
    setReadyRoute(routeValue);
  }, [routeValue]);

  useEffect(() => {
    if (!user || ACCESS_ROLES.includes(role)) {
      setCustomPermission(false);
      setPermissionLoading(false);
      return;
    }
    let active = true;
    setPermissionLoading(true);
    supabase.from("app_records").select("data").eq("collection", "permissions")
      .then(({ data, error }) => {
        if (!active) return;
        const hasPermission = !error && (data || []).some(({ data: item }) => {
          const roles = String(item?.roles || "").split(",").map((value) => value.trim());
          const actions = String(item?.actions || "").split(",").map((value) => value.trim().toLowerCase());
          return item?.key === `view:${view.path}` && roles.includes(role) && actions.includes("view");
        });
        setCustomPermission(hasPermission);
        setPermissionLoading(false);
      });
    return () => { active = false; };
  }, [view.path, role, user?.id]);

  useEffect(() => {
    try {
      const key = "3btechhub:manager:activity-records";
      const records = JSON.parse(window.localStorage.getItem(key) || "[]");
      const now = new Date();
      records.unshift({
        id: globalThis.crypto?.randomUUID?.() || `visit-${Date.now()}`,
        name: "View opened",
        user: user?.email || "Visitor",
        action: "Navigate",
        route: path,
        occurredAt: now.toISOString(),
        reportMonth: now.toISOString().slice(0, 7),
      });
      window.localStorage.setItem(key, JSON.stringify(records.slice(0, 1000)));
      window.dispatchEvent(new Event("3btechhub:management-change"));
      if (user?.id) {
        supabase.from("activity_events").insert({ user_id: user.id, user_email: user.email, action: "Navigate", route: path }).then(() => {});
      }
    } catch {
      // Activity logging must not block route rendering.
    }
  }, [path, user?.id]);

  useEffect(() => {
    if (loading || permissionLoading || user || allowed || isSignInRoute) return;

    // A signed-out Visitor may not open this route: preserve it and request sign-in.
    try {
      window.sessionStorage.setItem(RETURN_PATH_KEY, routeValue);
    } catch {
      // The route can still be opened manually after sign-in if storage is unavailable.
    }
    navigate(SIGN_IN_PATH, { replace: true });
  }, [path, user, loading, allowed, isSignInRoute, permissionLoading]);

  useEffect(() => {
    if (loading || permissionLoading || !user || allowed || isSignInRoute) {
      setDenied(false);
      return;
    }
    setDenied(true);
  }, [path, user, loading, allowed, isSignInRoute, permissionLoading]);

  if (readyRoute !== routeValue || loading || permissionLoading) {
    if (readyRoute !== routeValue) return createElement(RouteSkeleton);
    return createElement("div", {
      role: "status",
      "aria-label": "Checking access",
      "aria-live": "polite",
      "aria-busy": "true",
      style: { position: "absolute", width: "1px", height: "1px", padding: 0, margin: "-1px", overflow: "hidden", clip: "rect(0, 0, 0, 0)", whiteSpace: "nowrap", border: 0 },
    });
  }

  if (!user && !allowed && !isSignInRoute) {
    return createElement(RouteSkeleton);
  }

  if (user && !allowed && !isSignInRoute) {
    return createElement(
      "div",
      null,
      createElement(Toast, {
        key: path,
        message: denied ? "Access denied. Your account role cannot open this page." : "Checking page access...",
        type: "error",
      })
    );
  }

  return createElement(
    "div",
    { className: "route-content" },
    createElement(DocumentTitle, { parentName, viewName: view.name }),
    createElement(ActiveView)
  );
}
