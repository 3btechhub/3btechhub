export function renderFooter(activePage,{footerSlots,registry,renderFixedSlotGrid,pageById,pageHref,pageLabel,escapeHtml}) {
 const renderItem=item=>{switch(item.component){
 case "home-page":case "account-page":{const icon=item.component==="home-page"?"⌂":'<svg class="slot-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="7" r="3.2"></circle><path d="M5 20c.7-3.7 3.1-5.6 7-5.6s6.3 1.9 7 5.6"></path></svg>';return `<button class="footer-icon-link" type="button" data-route="${pageHref(item.component)}" aria-label="${escapeHtml(pageLabel(item.component))}" title="${escapeHtml(pageLabel(item.component))}" ${activePage.page===item.component?'aria-current="page"':""}>${icon}</button>`;}
 case "navigation-icon":return '<div class="floating-anchor navigation-anchor"><button class="icon-button" type="button" id="navigation-toggle" aria-label="Navigation" title="Navigation" aria-expanded="false"><svg class="slot-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M3 6h18M3 12h18M3 18h18"></path></svg></button><div id="navigation-panel" class="navigation-panel" hidden></div></div>';
 default:return "";}};
 return `<footer class="footer-area"><nav class="footer-links slot-grid" aria-label="Footer slots">${renderFixedSlotGrid(footerSlots.filter(x=>registry.has(x.component)),renderItem)}</nav></footer>`;
}
