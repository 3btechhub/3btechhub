import { renderRelation } from "../relations/composition.js";
export function renderMainArea({active,renderModule}) {
 const header=renderRelation("main-area","header-area",renderModule,{active});
 const middle=renderRelation("main-area","middle-area",renderModule,{active});
 const footer=renderRelation("main-area","footer-area",renderModule,{active});
 return `<main class="main-area">${header}${middle}${footer}</main>`;
}