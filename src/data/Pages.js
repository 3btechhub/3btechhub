/**
 * Page and View registry synchronized with the Notion "Page & View" database.
 * Paths are application routes; parent values preserve the database hierarchy.
 */
export const ACCESS_ROLES = ["Owner", "Admin", "Member", "Visitor"];

export const VIEW_RECORDS = [
  {
    id: "dashboard",
    name: "Dashboard",
    component: "Dashboard.jsx",
    parent: "Root.jsx",
    path: "/",
    accessPermission: ["Owner", "Admin", "Member", "Visitor"],
  },
  {
    id: "overview",
    name: "Overview",
    component: "Overview.jsx",
    parent: "home.jsx",
    path: "/home",
    accessPermission: ["Owner", "Admin", "Member", "Visitor"],
  },
  {
    id: "list",
    name: "List",
    component: "List.jsx",
    parent: "home.jsx",
    path: "/home/list",
    accessPermission: ["Owner", "Admin", "Member", "Visitor"],
  },
  {
    id: "detail",
    name: "Detail",
    component: "Detail.jsx",
    parent: "home.jsx",
    path: "/home/detail",
    accessPermission: ["Owner", "Admin", "Member", "Visitor"],
  },
  {
    id: "sign-in",
    name: "Sign-In",
    component: "Sign-In.jsx",
    parent: "account.jsx",
    path: "/account/signin",
    accessPermission: ["Owner", "Admin", "Member", "Visitor"],
  },
  {
    id: "sign-up",
    name: "Sign-Up",
    component: "Sign-Up.jsx",
    parent: "account.jsx",
    path: "/account/signup",
    accessPermission: ["Owner", "Admin", "Member", "Visitor"],
  },
  {
    id: "profile",
    name: "Profile",
    component: "Profile.jsx",
    parent: "account.jsx",
    path: "/account/profile",
    accessPermission: ["Owner", "Admin", "Member"],
  },
  {
    id: "brand", name: "Brand", component: "Brand.jsx", parent: "settings.jsx",
    path: "/settings/brand", accessPermission: ["Owner", "Admin", "Member", "Visitor"],
  },
  {
    id: "notification", name: "Notification", component: "Notification.jsx", parent: "settings.jsx",
    path: "/settings/notification", accessPermission: ["Owner", "Admin", "Member", "Visitor"],
  },
  {
    id: "navigation", name: "Navigation", component: "Navigation.jsx", parent: "settings.jsx",
    path: "/settings/navigation", accessPermission: ["Owner", "Admin", "Member", "Visitor"],
  },
  {
    id: "activity", name: "Activity", component: "Activity.jsx", parent: "settings.jsx",
    path: "/settings/activity", accessPermission: ["Owner", "Admin", "Member", "Visitor"],
  },
  {
    id: "slot-management", name: "Slot Management", component: "Slot-Management.jsx", parent: "settings.jsx",
    path: "/settings/slot-management", accessPermission: ["Owner", "Admin", "Member", "Visitor"],
  },
];

/**
 * Dashboard navigation cards represent the Home and Account parent pages.
 * Root is structural and is intentionally excluded from PageCard.
 */
export const PAGES = [
  {
    id: "home",
    name: "Home",
    url: "#/home",
    icon: null,
    title: "Home",
  },
  {
    id: "account",
    name: "Account",
    url: "#/account",
    icon: null,
    title: "Account",
  },
  {
    id: "settings",
    name: "Settings",
    url: "#/settings",
    icon: null,
    title: "Settings",
  },
];

export function getPageByUrl(url) {
  return PAGES.find(
    (page) => url === page.url || url.startsWith(`${page.url}/`)
  ) ?? PAGES[0];
}

export function getViewByPath(path) {
  return VIEW_RECORDS.find((view) => view.path === path) ?? null;
}
