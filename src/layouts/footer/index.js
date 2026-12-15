export function renderLayoutNavigation({tabs,mainTab,subTab,escapeText=value=>String(value??"")}){
  const selected=tabs.find(tab=>tab.name===mainTab)||tabs[0];
  const layoutTabs=selected?.subTabs||[];
  const categoryRow='<nav class="category-tabs" aria-label="Category Tab" role="tablist">'+tabs.map(tab=>'<button class="tab-button category-tab'+(tab.name===mainTab?' is-active':'')+'" type="button" role="tab" aria-selected="'+(tab.name===mainTab)+'" data-main-tab="'+escapeText(tab.name)+'">'+escapeText(tab.name)+'</button>').join('')+'</nav>';
  const layoutRow=layoutTabs.length
    ? '<nav class="layout-tabs" aria-label="Layout Tab" role="tablist">'+layoutTabs.map(name=>'<button class="tab-button layout-tab'+(name===subTab?' is-active':'')+'" type="button" role="tab" aria-selected="'+(name===subTab)+'" data-sub-tab="'+escapeText(name)+'">'+escapeText(name)+'</button>').join('')+'</nav>'
    : '';
  return '<div class="root-navigation" aria-label="Root Navigation">'+categoryRow+layoutRow+'</div>';
}

export function renderFooter({menuOpen=false}={}){
  return '<footer class="footer-area" aria-label="Website Footer">'+
    '<button class="footer-icon-button" type="button" data-action="back-home" aria-label="Home" title="Home"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/></svg></button>'+
    '<button class="footer-icon-button" type="button" data-action="account" aria-label="Account" title="Account"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg></button>'+
    '<button class="footer-icon-button" type="button" data-action="navigation" aria-label="Navigation" title="Navigation" aria-expanded="' + menuOpen + '"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/></svg></button>'+
  '</footer>';
}

export function renderNavigationMenu(){
  return '<nav class="floating-menu" aria-label="Navigation Menu"></nav>';
}
