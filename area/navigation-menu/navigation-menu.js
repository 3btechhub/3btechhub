// Navigation Menu Area. Targets and sections mirror the Notion Navigation Menu Items records.
export const navigationPageOrder = [
  "4436156ae4b380d08646f9514953e66b",
  "4426156ae4b381d68d7ee7c5aef0b823",
  "4426156ae4b38174acadfb89458842f1",
  "4426156ae4b381d7a26efb1c7a98ea37",
  "4426156ae4b3814c9f30fba3e1b36d94",
  "4426156ae4b3811798cee00584e48ca0",
  "4426156ae4b3818c961df185cb3e00af",
  "4426156ae4b3811ca120f9a0d69cd348",
  "4426156ae4b38196a5b2decb4a20ce2f"
];

export const navigationPreferenceItems = ["Color Mode"];

const navigationItems = [
  { parentPageId:"4426156ae4b38174acadfb89458842f1", targetId:"4426156ae4b381a693e6ef3c679ef4a0", type:"View", section:"Link" },
  { parentPageId:"4426156ae4b38174acadfb89458842f1", targetId:"4426156ae4b38142b375fa9db4b18866", type:"View", section:"Link" },
  { parentPageId:"4426156ae4b38174acadfb89458842f1", targetId:"4426156ae4b381788f8fe3588e540fc9", type:"View", section:"Link" },
  { parentPageId:"4426156ae4b3811ca120f9a0d69cd348", targetId:"4426156ae4b3816a8594c00cd93df41d", type:"View", section:"Link" },
  { parentPageId:"4426156ae4b3811ca120f9a0d69cd348", targetId:"4426156ae4b381b09cb1de97d7976785", type:"View", section:"Link" },
  { parentPageId:"4426156ae4b3811ca120f9a0d69cd348", targetId:"4426156ae4b381adafeee35e66b2e479", type:"View", section:"Link" },
  { parentPageId:"4426156ae4b381d7a26efb1c7a98ea37", targetId:"4426156ae4b38168993bff9eb92fb12c", type:"View", section:"Link" },
  { parentPageId:"4426156ae4b381d7a26efb1c7a98ea37", targetId:"4426156ae4b381719bdfc51cb6f3a5a9", type:"View", section:"Link" },
  { parentPageId:"4426156ae4b381d7a26efb1c7a98ea37", targetId:"4426156ae4b38198bbb4eb6bcd564675", type:"View", section:"Link" },
  { parentPageId:"4426156ae4b381d7a26efb1c7a98ea37", targetId:"4426156ae4b38104a0a8ebb828de2d1b", type:"View", section:"Link" },
  { parentPageId:"4426156ae4b3811798cee00584e48ca0", targetId:"4426156ae4b381d6a07ed1f90ac2b21a", type:"View", section:"Link" },
  { parentPageId:"4426156ae4b381d68d7ee7c5aef0b823", targetId:"4426156ae4b3819c8befd1e0b8e1c8ce", type:"View", section:"Link" },
  { parentPageId:"4426156ae4b381d68d7ee7c5aef0b823", targetId:"4426156ae4b381e8ba11c6eb309f8e35", type:"View", section:"Link" },
  { parentPageId:"4426156ae4b381d68d7ee7c5aef0b823", targetId:"4426156ae4b38103b0e2cd1c6ad182de", type:"View", section:"Link" },
  { parentPageId:"4426156ae4b381d68d7ee7c5aef0b823", targetId:"4426156ae4b38171 9bdfc51cb6f3a5a9".replaceAll(" ",""), type:"View", section:"Link" },
  { parentPageId:"4426156ae4b381d68d7ee7c5aef0b823", targetId:"4426156ae4b381f0acf5f9b059579199", type:"View", section:"Link" },
  { parentPageId:"4426156ae4b3814c9f30fba3e1b36d94", targetId:"4426156ae4b381acac0bd229d59ec853", type:"View", section:"Link" },
  { parentPageId:"4426156ae4b3814c9f30fba3e1b36d94", targetId:"4426156ae4b38186b16fcd7061f645d1", type:"View", section:"Link" },
  { parentPageId:"4426156ae4b3814c9f30fba3e1b36d94", targetId:"4426156ae4b3810a924fdf6181ca8456", type:"View", section:"Link" },
  { parentPageId:"4426156ae4b3814c9f30fba3e1b36d94", targetId:"4426156ae4b381e0933fe18b19d48902", type:"View", section:"Link" },
  { parentPageId:"4426156ae4b3818c961df185cb3e00af", targetId:"4426156ae4b3816e9978e9b4d1b7f0e9", type:"View", section:"Link" },
  { parentPageId:"4426156ae4b3818c961df185cb3e00af", targetId:"4426156ae4b3819eb241c3a82a37b8c9", type:"View", section:"Link" },
  { parentPageId:"4426156ae4b3818c961df185cb3e00af", targetId:"4426156ae4b381f3af89debfc21ffe24", type:"View", section:"Link" },
  { parentPageId:"4436156ae4b380d08646f9514953e66b", targetId:"4436156ae4b380479a6be5d8b5a924d7", type:"View", section:"Link" },
  { parentPageId:"4426156ae4b38196a5b2decb4a20ce2f", targetId:"4426156ae4b3810ab6e0c6ac3ae4817c", type:"View", section:"Link" },
  { parentPageId:"4426156ae4b38196a5b2decb4a20ce2f", targetId:"4426156ae4b3805f9467fb091e0d0acf", type:"View", section:"Link" },
  { parentPageId:"4426156ae4b38196a5b2decb4a20ce2f", targetId:"4426156ae4b38154b820d4c23b1d3909", type:"View", section:"Link" },
  { parentPageId:"4426156ae4b38196a5b2decb4a20ce2f", targetId:"4426156ae4b381a0b4abcca3015895bf", type:"View", section:"Link" },
  { parentPageId:"4426156ae4b38196a5b2decb4a20ce2f", targetId:"4426156ae4b381b39067d78bb4463a60", type:"View", section:"Link" }
];

export function navigationMarkup({pages,pageOrder,preferences,hrefFor,esc}) {
  const ordered=(pageOrder||navigationPageOrder).map(id=>pages.find(page=>page.id===id)).filter(Boolean);
  const groups=ordered.map(page=>{
    const views=navigationItems
      .filter(item=>item.parentPageId===page.id && item.type==="View" && item.section==="Link")
      .map(item=>page.views.find(view=>view.id===item.targetId))
      .filter(Boolean)
      .sort((a,b)=>a.order-b.order);
    if(!views.length)return "";
    const defaultView=page.views.slice().sort((a,b)=>a.order-b.order)[0];
    const pageHeading='<h3><a class="nav-page-link" href="'+hrefFor(page,defaultView)+'">'+esc(page.name)+'</a></h3>';
    const links=views.map(view=>'<a class="nav-view" href="'+hrefFor(page,view)+'">'+esc(view.name)+'</a>').join("");
    return '<section class="nav-group">'+pageHeading+'<div class="nav-view-list">'+links+'</div></section>';
  }).join("");
  const showColorMode=(preferences||navigationPreferenceItems).includes("Color Mode");
  const identity='<section class="nav-identity"><h3>Heading</h3></section>';
  const preference=showColorMode
    ? '<section class="navigation-preferences" aria-label="Preference"><h3>Preference</h3><div class="preference-item"><span class="preference-label">Color Mode</span><button class="color-mode-switch" type="button" role="switch" aria-checked="false" aria-label="Switch to dark mode" data-color-mode-toggle><span class="color-mode-switch__track" aria-hidden="true"><span class="color-mode-switch__thumb"></span></span><span class="color-mode-switch__value">Light</span></button></div></section>'
    : "";
  return '<aside id="navigation-menu" class="navigation-menu area--navigation-menu" aria-label="Navigation Menu" hidden>'+
    '<header class="navigation-heading"><h2>Navigation Menu</h2></header>'+
    identity+
    '<section class="navigation-links" aria-label="Link">'+groups+'</section>'+
    preference+'</aside>';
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
