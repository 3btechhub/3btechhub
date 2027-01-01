import { createDocumentTitle } from "../../component/document-title/document-title.js";
// Body Shell: provides the active View's document title, content stage and Areas.
export function renderBody({bodyShell,currentRoute,setEntityStyles,navigationMarkup,notificationMarkup,applyColorMode,activeColorMode,esc,navigationPageOrder,navigationPreferenceItems,hrefFor,pages}) {
  const state=currentRoute();
  const page=state.page;
  const view=state.view;
  setEntityStyles(page,view);
  document.title=view.name+" | 3B TECH HUB";
  bodyShell.innerHTML=
    '<section class="view-content" data-page="'+esc(page.name)+'" data-view="'+esc(view.name)+'">'+
    createDocumentTitle(view.name).outerHTML+
    '<div class="view-stage" aria-label="'+esc(view.name)+' content area"></div></section>'+
    navigationMarkup({pages,pageOrder:navigationPageOrder,preferences:navigationPreferenceItems,hrefFor,esc})+
    notificationMarkup();
  const stage=bodyShell.querySelector(".view-stage");
  stage.dataset.route=page.slug+"/"+view.slug;
  window.dispatchEvent(new CustomEvent("3btechhub:view-rendered"));
  applyColorMode(activeColorMode());
}
