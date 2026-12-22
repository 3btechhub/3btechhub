import { orderPageCards, bindPageCardReordering } from "../features/interactions/page-card-reorder.js";
const icons={
 "account-page":'<path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z"></path><path d="M4.5 20a7.5 7.5 0 0 1 15 0"></path>',
 "administration-page":'<path d="M12 3 20 6v5c0 5-3.4 8.3-8 10-4.6-1.7-8-5-8-10V6l8-3Z"></path><path d="m8.5 12 2.2 2.2 4.8-4.8"></path>',
 "content-page":'<rect x="3" y="3" width="8" height="8" rx="1.5"></rect><rect x="13" y="3" width="8" height="8" rx="1.5"></rect><rect x="3" y="13" width="8" height="8" rx="1.5"></rect><rect x="13" y="13" width="8" height="8" rx="1.5"></rect>',
 "home-page":'<path d="m3 10 9-7 9 7"></path><path d="M5.5 9v11h13V9M9.5 20v-6h5v6"></path>',
 "media-page":'<rect x="3" y="4" width="18" height="16" rx="2"></rect><circle cx="8.5" cy="9" r="1.5"></circle><path d="m21 15-5-5L5 20"></path>',
 "preference-page":'<path d="M4 6h16M4 12h16M4 18h16"></path><circle cx="9" cy="6" r="2"></circle><circle cx="15" cy="12" r="2"></circle><circle cx="11" cy="18" r="2"></circle>',
 "settings-page":'<circle cx="12" cy="12" r="3"></circle><path d="m19.4 15 .1.1 1.4 1.1-1.5 2.6-1.7-.6a8 8 0 0 1-1.7 1l-.3 1.8h-3l-.3-1.8a8 8 0 0 1-1.7-1l-1.7.6-1.5-2.6 1.4-1.1a7 7 0 0 1 0-2l-1.4-1.1 1.5-2.6 1.7.6a8 8 0 0 1 1.7-1L12 7.2h3l.3 1.8a8 8 0 0 1 1.7 1l1.7-.6 1.5 2.6-1.4 1.1a7 7 0 0 1 0 1.9Z"></path>'
};
export function renderPageTitleCard({pageLayout,pageHref,getActivePageAndLayout,pageLabel,escapeHtml}){
 const visiblePages=pageLayout.filter(record=>record.page!=="root-shell-entry");
 return `<section class="page-card-manager">
  <div class="page-card-actions" aria-label="Page card ordering controls" hidden>
   <button type="button" data-reorder-action="save">Save</button>
   <button type="button" data-reorder-action="cancel">Cancel</button>
   <button type="button" data-reorder-action="reset">Reset Default</button>
  </div>
  <div class="page-card-grid">${orderPageCards(visiblePages).map(record=>`<button class="page-card" type="button" data-page-card="${record.page}" data-route="${pageHref(record.page)}" ${getActivePageAndLayout().page.page===record.page?'aria-current="page"':""}><svg class="page-card-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${icons[record.page]||'<circle cx="12" cy="12" r="8"></circle><path d="M12 8v8M8 12h8"></path>'}</svg><span class="page-card-label">${escapeHtml(pageLabel(record.page))}</span></button>`).join("")}</div>
 </section>`;
}
