export function renderFooter({tabs,mainTab,subTab,subSubTab,escapeText=value=>String(value??"")}){
  const selected=tabs.find(tab=>tab.name===mainTab)||tabs[0];
  const subTabs=selected?.subTabs||[];
  const normalize=tab=>typeof tab==='string'?{name:tab,children:[]}:tab;
  const selectedSub=subTabs.map(normalize).find(tab=>tab.name===subTab);
  const children=selectedSub?.children||[];
  const childRow=children.length
    ? '<nav class="footer-sub-sub-tabs" aria-label="Nested Sub Tabs" role="tablist">'+children.map(name=>'<button class="tab-button sub-sub-tab'+(name===subSubTab?' is-active':'')+'" type="button" role="tab" aria-selected="'+(name===subSubTab)+'" data-sub-sub-tab="'+escapeText(name)+'">'+escapeText(name)+'</button>').join('')+'</nav>'
    : '';
  const subRow=subTabs.length
    ? '<nav class="footer-sub-tabs" aria-label="Sub Tabs" role="tablist">'+subTabs.map(raw=>{const tab=normalize(raw);return '<button class="tab-button sub-tab'+(tab.name===subTab?' is-active':'')+'" type="button" role="tab" aria-selected="'+(tab.name===subTab)+'" data-sub-tab="'+escapeText(tab.name)+'">'+escapeText(tab.name)+'</button>';}).join('')+'</nav>'
    : '';
  const mainRow='<nav class="footer-main-tabs" aria-label="Main Tabs" role="tablist">'+tabs.map(tab=>'<button class="tab-button main-tab'+(tab.name===mainTab?' is-active':'')+'" type="button" role="tab" aria-selected="'+(tab.name===mainTab)+'" data-main-tab="'+escapeText(tab.name)+'">'+escapeText(tab.name)+'</button>').join('')+'</nav>';
  return '<footer class="footer-area" aria-label="Website Tabs">'+childRow+subRow+mainRow+'</footer>';
}
