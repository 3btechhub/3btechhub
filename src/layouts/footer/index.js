export function renderFooter({tabs,mainTab,subTab,escapeText=value=>String(value??"")}){
  const selected=tabs.find(tab=>tab.name===mainTab)||tabs[0];
  const subTabs=selected?.subTabs||[];
  const subRow=subTabs.length
    ? '<nav class="footer-sub-tabs" aria-label="Sub Tabs" role="tablist">'+subTabs.map(name=>'<button class="tab-button sub-tab'+(name===subTab?' is-active':'')+'" type="button" role="tab" aria-selected="'+(name===subTab)+'" data-sub-tab="'+escapeText(name)+'">'+escapeText(name)+'</button>').join('')+'</nav>'
    : '';
  const mainRow='<nav class="footer-main-tabs" aria-label="Main Tabs" role="tablist">'+tabs.map(tab=>'<button class="tab-button main-tab'+(tab.name===mainTab?' is-active':'')+'" type="button" role="tab" aria-selected="'+(tab.name===mainTab)+'" data-main-tab="'+escapeText(tab.name)+'">'+escapeText(tab.name)+'</button>').join('')+'</nav>';
  return '<footer class="footer-area" aria-label="Website Tabs">'+subRow+mainRow+'</footer>';
}
