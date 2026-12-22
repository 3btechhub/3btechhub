import { renderRelation } from "../relations/composition.js";
export function renderContentAreaShell({renderModule}) {
 const pageContent=renderRelation("content-area","page-content",renderModule,{});
 return '<section class="content-area" aria-label="Content Area">'+pageContent+'</section>';
}