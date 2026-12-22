import { renderParent } from "../relations/composition.js";
export function renderNavigationPanel(context={}) {
 return renderParent("navigation-panel",({children}) =>
  `${children["navigation-links-section"]||""}<div class="navigation-separator" role="separator" aria-orientation="horizontal"></div>${children["navigation-preferences-section"]||""}`,
  context.renderModule,context);
}