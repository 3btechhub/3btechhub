/* Route-to-view dispatch kept separate from page content components. */
export const PAGE_ROUTE_GROUPS = Object.freeze({
  home: ["/home"],
  account: ["/account/signin", "/account/signup", "/account/profile"],
  settings: ["/settings/brand", "/settings/notification", "/settings/navigation", "/settings/activity", "/settings/slot-management"],
  preferences: ["/preferences/region", "/preferences/language"],
  customization: ["/customization/theme", "/customization/color"],
  administration: ["/administration/user", "/administration/role", "/administration/permission"]
});
export function getPageRouteGroup(route) {
  return Object.entries(PAGE_ROUTE_GROUPS).find(([, routes]) => routes.includes(route))?.[0] || "other";
}
