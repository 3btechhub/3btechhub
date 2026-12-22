import { renderRelation } from "../relations/composition.js";
export function renderFooter(activePage,{footerSlots,registry,renderFixedSlotGrid,pageHref,pageLabel,escapeHtml,renderModule}) {
 const renderItem=item=>{
  const iconModule=item.component==="home-page"?"home-icon":item.component==="account-page"?"account-icon":item.component;
  const icon=renderRelation("footer-area",iconModule,renderModule,{});
  if(!icon) return "";
  if(item.component==="navigation-component") return icon;
  return `<button class="footer-icon-link" type="button" data-route="${pageHref(item.component)}" aria-label="${escapeHtml(pageLabel(item.component))}" title="${escapeHtml(pageLabel(item.component))}" ${activePage.page===item.component?'aria-current="page"':""}>${icon}</button>`;
 };
 return `<footer class="footer-area"><nav class="footer-links slot-grid" aria-label="Footer slots">${renderFixedSlotGrid(footerSlots.filter(x=>registry.has(x.component)),renderItem)}</nav></footer>`;
}