export function renderHeader({title,logoUrl,logoStep,escapeText}){
  const logo=logoUrl?`<img class="logo-image" src="${escapeText(logoUrl)}" alt="3B TECH HUB">`:`<span class="logo-mark" id="logo-mark">${escapeText(logoStep)}</span>`;
  return `<header class="header-area" aria-label="Website header"><div class="header-brand">${logo}<span class="brand-title" id="header-title">${escapeText(title)}</span></div><button class="icon-button" type="button" data-action="notifications" aria-label="Notifications" title="Notifications">♢</button></header>`;
}
