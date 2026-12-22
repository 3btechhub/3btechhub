import { renderParent } from "../relations/composition.js";
export function renderContentAreaShell(props) {
 return renderParent("content-area",({children}) =>
  '<section class="content-area" aria-label="Content Area">'+(children["page-content"]||"")+'</section>',
  props.renderModule,props);
}