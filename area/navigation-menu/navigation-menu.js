export const navigationPageOrder = [
  "4436156ae4b380d08646f9514953e66b",
  "4426156ae4b381d68d7ee7c5aef0b823",
  "4426156ae4b381d7a26efb1c7a98ea37",
  "4426156ae4b38174acadfb89458842f1",
  "4426156ae4b3811ca120f9a0d69cd348",
  "4426156ae4b3811798cee00584e48ca0",
  "4426156ae4b3818c961df185cb3e00af",
  "4426156ae4b38196a5b2decb4a20ce2f",
  "4426156ae4b3814c9f30fba3e1b36d94"
];
export const navigationPreferenceItems = ["Color Mode"];

// Navigation Menu Area: renders the Page/View links and its configured preference switch.
export function navigationMarkup({pages,pageOrder,preferences,hrefFor,esc}) {
  const menuPages=(pageOrder||[]).map(id=>pages.find(page=>page.id===id)).filter(Boolean);
  const viewGroups=menuPages.map(page=>{
    const pageLink='<a class="nav-page-link" href="'+hrefFor(page,page.views.slice().sort((a,b)=>a.order-b.order)[0])+'">'+esc(page.name)+'</a>';
    const links=page.views.slice().sort((a,b)=>a.order-b.order).map(view=>
      '<a class="nav-view" href="'+hrefFor(page,view)+'">'+esc(view.name)+'</a>'
    ).join("");
    return '<section class="nav-group"><h3>'+pageLink+'</h3><div class="nav-view-list">'+links+'</div></section>';
  }).join("");
  const preferenceMarkup=(preferences||[]).includes("Color Mode")
    ? '<section class="navigation-preferences" aria-label="Preferences"><h3>Preferences</h3><div class="preference-item"><span class="preference-label">Color Mode</span><button class="color-mode-switch" type="button" role="switch" aria-checked="false" aria-label="Switch to dark mode" data-color-mode-toggle><span class="color-mode-switch__track" aria-hidden="true"><span class="color-mode-switch__thumb"></span></span><span class="color-mode-switch__value">Light</span></button></div></section>'
    : "";
  return '<aside id="navigation-menu" class="navigation-menu area--navigation-menu" aria-label="Navigation Menu" hidden>'+
    '<header class="navigation-heading"><h2>Navigation Menu</h2></header>'+
    '<section class="navigation-links" aria-label="Links">'+viewGroups+'</section>'+
    preferenceMarkup+'</aside>';
}
export function toggleNavigation(force) {
  const menu=document.getElementById("navigation-menu");
  if(!menu)return;
  const open=typeof force==="boolean"?force:menu.hidden;
  menu.hidden=!open;
  const trigger=document.querySelector("[data-navigation-toggle]");
  if(trigger){
    trigger.setAttribute("aria-expanded",String(open));
    trigger.setAttribute("aria-label",open?"Close Navigation Menu":"Open Navigation Menu");
    const icon=trigger.querySelector("use");
    if(icon)icon.setAttribute("href",new URL("../../icon/navigation/navigation.svg",import.meta.url).href+"#"+(open?"close":"menu"));
  }
}
