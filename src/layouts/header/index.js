export function renderHeader({websiteTitle='3B TECH HUB',pageTitle,logoUrl,logoStep,notificationsOpen=false,escapeText=value=>String(value??'')}) {
  const title=escapeText(websiteTitle);
  const logo = logoUrl
    ? '<img class="logo-image" src="' + escapeText(logoUrl) + '" alt="' + title + '">'
    : '<span class="logo-mark" id="logo-mark">' + escapeText(logoStep) + '</span>';
  return '<header class="header-area" aria-label="Website header">' +
    '<div class="header-brand">' + logo + '<span class="header-website-title">' + title + '</span></div>' +
    '<span class="header-page-title" id="header-page-title">' + escapeText(pageTitle) + '</span>' +
    '<span class="header-website-title header-website-title-final">' + title + '</span>' +
    '<button class="icon-button" type="button" data-action="notifications" aria-label="Notifications" aria-expanded="' + notificationsOpen + '" title="Notifications">' +
      '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9"/><path d="M10 21h4"/></svg>' +
    '</button>' +
  '</header>';
}
