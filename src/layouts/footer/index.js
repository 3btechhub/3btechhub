export function renderFooter({tabs,mainTab,subTab,escapeText=value=>String(value??"")}){
  const selected=tabs.find(tab=>tab.name===mainTab)||tabs[0];
  const layoutTabs=selected?.subTabs||[];
  const layoutRow=layoutTabs.length
    ? '<nav class="footer-layout-tabs" aria-label="Layout Tabs" role="tablist">'+layoutTabs.map(name=>'<button class="tab-button layout-tab'+(name===subTab?' is-active':'')+'" type="button" role="tab" aria-selected="'+(name===subTab)+'" data-sub-tab="'+escapeText(name)+'">'+escapeText(name)+'</button>').join('')+'</nav>'
    : '';
  const categoryRow='<nav class="footer-category-tabs" aria-label="Layout Category Tabs" role="tablist">'+tabs.map(tab=>'<button class="tab-button category-tab'+(tab.name===mainTab?' is-active':'')+'" type="button" role="tab" aria-selected="'+(tab.name===mainTab)+'" data-main-tab="'+escapeText(tab.name)+'">'+escapeText(tab.name)+'</button>').join('')+'</nav>';
  return '<footer class="footer-area" aria-label="Website Layout Navigation">'+layoutRow+categoryRow+'</footer>';
}
