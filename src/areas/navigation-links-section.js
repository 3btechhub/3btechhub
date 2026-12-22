export function renderNavigationLinksSection({pageLayout,pageHref,getActivePageAndLayout,pageLabel,escapeHtml}) {
 const links=pageLayout.map(record=>`<button class="navigation-page-link" type="button" data-route="${pageHref(record.page)}" ${getActivePageAndLayout().page.page===record.page?'aria-current="page"':""}>${escapeHtml(pageLabel(record.page))}</button>`).join("");
 return `<div class="navigation-section navigation-links-section"><nav class="navigation-page-links" aria-label="Pages">${links}</nav></div>`;
}