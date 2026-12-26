/* Resolves a route to its independent page/view renderer. */
export function createPageRouter({overview,notificationPage,activityPage,brandPage,preferencePage,customizationPage,userPage,generic,cards,pages}) {
  const handlers = Object.freeze({
    "/home": overview,
    "/settings/notification": notificationPage,
    "/settings/activity": activityPage,
    "/settings/brand": brandPage,
    "/preferences/region": () => preferencePage("region"),
    "/preferences/language": () => preferencePage("language"),
    "/customization/theme": () => customizationPage("theme"),
    "/customization/color": () => customizationPage("color"),
    "/administration/user": userPage
  });
  return async function renderPage(view) {
    const route = view?.[1] || "/";
    const key = route.split("/").filter(Boolean).pop() || "dashboard";
    if (handlers[route]) return handlers[route]();
    if (route === "/") return '<section class="view"><h1>Dashboard</h1><p class="muted">Application management workspace.</p>' + cards(pages) + '</section>';
    return generic(key);
  };
}
