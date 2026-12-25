/**
 * Page and View registry synchronized with the Notion "Page & View" database.
 * Paths are application routes; parent values preserve the database hierarchy.
 * Dashboard belongs to the structural Root Page. Home has exactly three Views:
 * Overview, List, and Detail.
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
  {
    id: "content", name: "Content", component: "Content.jsx", parent: "content.jsx",
    path: "/content", accessPermission: ["Owner", "Admin", "Member", "Visitor"],
  },
  {
    id: "media", name: "Media", component: "Media.jsx", parent: "media.jsx",
    path: "/media", accessPermission: ["Owner", "Admin", "Member", "Visitor"],
  },
  {
    id: "preferences", name: "Preferences", component: "Preferences.jsx", parent: "preferences.jsx",
    path: "/preferences", accessPermission: ["Owner", "Admin", "Member", "Visitor"],
  },
  {
    id: "customization", name: "Customization", component: "Customization.jsx", parent: "customization.jsx",
    path: "/customization", accessPermission: ["Owner", "Admin", "Member", "Visitor"],
  },
  {
    id: "administration", name: "Administration", component: "Administration.jsx", parent: "administration.jsx",
    path: "/administration", accessPermission: ["Owner", "Admin"],
  },
  {
    id: "service", name: "Service", component: "Service.jsx", parent: "content.jsx",
    path: "/content/service", accessPermission: ["Owner", "Admin", "Member", "Visitor"],
  },
  {
    id: "product", name: "Product", component: "Product.jsx", parent: "content.jsx",
    path: "/content/product", accessPermission: ["Owner", "Admin", "Member", "Visitor"],
  },
  {
    id: "technician", name: "Technician", component: "Technician.jsx", parent: "content.jsx",
    path: "/content/technician", accessPermission: ["Owner", "Admin", "Member", "Visitor"],
  },
  {
    id: "workshop", name: "Workshop", component: "Workshop.jsx", parent: "content.jsx",
    path: "/content/workshop", accessPermission: ["Owner", "Admin", "Member", "Visitor"],
  },
  {
    id: "image", name: "Image", component: "Image.jsx", parent: "media.jsx",
    path: "/media/image", accessPermission: ["Owner", "Admin", "Member", "Visitor"],
  },
  {
    id: "video", name: "Video", component: "Video.jsx", parent: "media.jsx",
    path: "/media/video", accessPermission: ["Owner", "Admin", "Member", "Visitor"],
  },
  {
    id: "icon", name: "Icon", component: "Icon.jsx", parent: "media.jsx",
    path: "/media/icon", accessPermission: ["Owner", "Admin", "Member", "Visitor"],
  },
  {
    id: "file", name: "File", component: "File.jsx", parent: "media.jsx",
    path: "/media/file", accessPermission: ["Owner", "Admin", "Member", "Visitor"],
  },
  {
    id: "region", name: "Region", component: "Region.jsx", parent: "preferences.jsx",
    path: "/preferences/region", accessPermission: ["Owner", "Admin", "Member", "Visitor"],
  },
  {
    id: "language", name: "Language", component: "Language.jsx", parent: "preferences.jsx",
    path: "/preferences/language", accessPermission: ["Owner", "Admin", "Member", "Visitor"],
  },
  {
    id: "theme", name: "Theme", component: "Theme.jsx", parent: "customization.jsx",
    path: "/customization/theme", accessPermission: ["Owner", "Admin", "Member", "Visitor"],
  },
  {
    id: "color", name: "Color", component: "Color.jsx", parent: "customization.jsx",
    path: "/customization/color", accessPermission: ["Owner", "Admin", "Member", "Visitor"],
  },
  {
    id: "user", name: "User", component: "User.jsx", parent: "administration.jsx",
    path: "/administration/user", accessPermission: ["Owner", "Admin"],
  },
  {
    id: "role", name: "Role", component: "Role.jsx", parent: "administration.jsx",
    path: "/administration/role", accessPermission: ["Owner", "Admin"],
  },
  {
    id: "permission", name: "Permission", component: "Permission.jsx", parent: "administration.jsx",
    path: "/administration/permission", accessPermission: ["Owner", "Admin"],
  },
];

/**
 * PageCard lists regular Pages only. Root is structural and is excluded.
 * Dashboard is the Root Page View, not a Home Page View.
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
  {
    id: "content",
    name: "Content",
    url: "#/content",
    icon: null,
    title: "Content",
  },
  {
    id: "media",
    name: "Media",
    url: "#/media",
    icon: null,
    title: "Media",
  },
  {
    id: "preferences",
    name: "Preferences",
    url: "#/preferences",
    icon: null,
    title: "Preferences",
  },
  {
    id: "customization",
    name: "Customization",
    url: "#/customization",
    icon: null,
    title: "Customization",
  },
  {
    id: "administration",
    name: "Administration",
    url: "#/administration",
    icon: null,
    title: "Administration",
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
