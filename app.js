import { pages, views, shells, areas, icons, headerSlots, footerSlots } from "./architecture/notion-spec.mjs";

const headerShell=document.querySelector("#header-shell");
const bodyShell=document.querySelector("#body-shell");
const footerShell=document.querySelector("#footer-shell");
const rootPage=pages.find(page=>page.isRoot);
const escapeHtml=value=>String(value??"").replace(/[&<>"']/g,char=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));
const orderedViews=page=>views.filter(view=>view.parentId===page.id).sort((a,b)=>a.order-b.order);
const defaultView=page=>orderedViews(page).find(view=>view.order===1)||null;
const pageHref=page=>page.isRoot?"/":(defaultView(page)?.path||page.path);
const navIcon='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/></svg>';

function renderHeader(){
  headerShell.dataset.shell="Header";
  headerShell.innerHTML='<div class="header-slot-grid">'+headerSlots.map(slot=>'<div class="header-slot" data-slot="'+escapeHtml(slot.name)+'" aria-hidden="true"></div>').join("")+'</div>';
}
function renderFooter(){
  footerShell.dataset.shell="Footer";
  footerShell.innerHTML='<div class="footer-slot-grid">'+footerSlots.map(slot=>{
    if(slot.action==="Open Navigation Menu"&&slot.containedIcon==="Navigation"){
      return '<button class="footer-slot footer-slot--action" type="button" data-navigation-toggle aria-label="Open Navigation Menu" aria-expanded="false">'+navIcon+'</button>';
    }
    return '<div class="footer-slot" data-slot="'+escapeHtml(slot.name)+'" aria-hidden="true"></div>';
  }).join("")+'</div>';
}
function navigationMarkup(){
  const area=areas.find(item=>item.name==="Navigation Menu");
  const pageItems=pages.map(page=>'<a class="nav-page" href="#'+escapeHtml(pageHref(page))+'">'+escapeHtml(page.name)+'</a>').join("");
  const viewGroups=pages.map(page=>{
    const items=orderedViews(page);
    return '<section class="nav-group"><h3>'+escapeHtml(page.name)+'</h3><div class="nav-view-list">'+items.map(view=>'<a class="nav-view" href="#'+escapeHtml(view.path)+'"><span>'+escapeHtml(view.name)+'</span><small>Order '+view.order+'</small></a>').join("")+'</div></section>';
  }).join("");
  return '<aside id="navigation-menu" class="navigation-menu" aria-label="'+escapeHtml(area?.name||"Navigation Menu")+'" hidden><div class="navigation-heading"><div><p class="eyebrow">3B TECH HUB</p><h2>'+escapeHtml(area?.name||"Navigation Menu")+'</h2></div><button class="navigation-close" type="button" data-navigation-close aria-label="Close Navigation Menu">×</button></div><section class="nav-pages"><h3>Pages</h3>'+pageItems+'</section><section class="nav-views"><h3>Views</h3>'+viewGroups+'</section></aside>';
}
function resolveRoute(){
  const route=(location.hash.slice(1).split("?")[0]||"/");
  if(route==="/"){
    const page=rootPage;
    return {page,view:page?defaultView(page):null};
  }
  const directView=views.find(view=>view.path===route);
  if(directView)return {page:pages.find(page=>page.id===directView.parentId),view:directView};
  const directPage=pages.find(page=>page.path===route);
  if(directPage)return {page:directPage,view:defaultView(directPage)};
  const page=rootPage;
  return {page,view:page?defaultView(page):null};
}
function renderBody(){
  const {page,view}=resolveRoute();
  const title=view?.name||page?.name||"Home";
  document.title=title+" | 3B TECH HUB";
  bodyShell.dataset.shell="Body";
  bodyShell.innerHTML='<section class="view-content" data-page="'+escapeHtml(page?.name||"")+'" data-view="'+escapeHtml(view?.name||"")+'"><p class="eyebrow">'+escapeHtml(page?.name||"")+(view?" · View "+view.order:"")+'</p><h1>'+escapeHtml(title)+'</h1><div class="content-placeholder" aria-label="View content area"></div></section>'+navigationMarkup();
}
function toggleNavigation(force){
  const menu=document.querySelector("#navigation-menu");
  if(!menu)return;
  const open=typeof force==="boolean"?force:menu.hidden;
  menu.hidden=!open;
  document.querySelector("[data-navigation-toggle]")?.setAttribute("aria-expanded",String(open));
}
document.addEventListener("click",event=>{
  if(event.target.closest("[data-navigation-toggle]")){toggleNavigation();return;}
  if(event.target.closest("[data-navigation-close]")){toggleNavigation(false);return;}
  const link=event.target.closest("#navigation-menu a");
  if(link){toggleNavigation(false);return;}
});
window.addEventListener("hashchange",()=>{renderBody();toggleNavigation(false)});
renderHeader();
renderFooter();
renderBody();
