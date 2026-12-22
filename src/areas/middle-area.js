import { renderRelation } from "../relations/composition.js";
export function renderMiddleArea({active,renderModule}) {
 const title=renderRelation("middle-area","document-title-area",renderModule,{active});
 const switcher=renderRelation("middle-area","layout-pill-button",renderModule,{active});
 const content=renderRelation("middle-area","content-area",renderModule,{active});
 return `<div class="middle-area" aria-label="Document and Content">${title}${switcher}${content}</div>`;
}