import {renderNavigationIcon} from "../components/navigation-icon.js";
export function renderFooter(activePage,{footerSlots,registry,renderFixedSlotGrid,pageById,pageHref,pageLabel,escapeHtml}) {
 const renderItem=item=>{switch(item.component){
 case "home-page":case "account-page":{const icon=item.component==="home-page"?'<svg class="slot-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="m3 10 9-7 9 7"></path><path d="M5.5 9v11h13V9M9.5 20v-6h5v6"></path></svg>':'<svg class="slot-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="7" r="3.2"></circle><path d="M5 20c.7-3.7 3.1-5.6 7-5.6s6.3 1.9 7 5.6"></path></svg>';return `<button class="footer-icon-link" type="button" data-route="${pageHref(item.component)}" aria-label="${escapeHtml(pageLabel(item.component))}" title="${escapeHtml(pageLabel(item.component))}" ${activePage.page===item.component?'aria-current="page"':""}>${icon}</button>`;}
 case "navigation-component":return renderNavigationIcon();
 default:return "";}};
 return `<footer class="footer-area"><nav class="footer-links slot-grid" aria-label="Footer slots">${renderFixedSlotGrid(footerSlots.filter(x=>registry.has(x.component)),renderItem)}</nav></footer>`;
}
