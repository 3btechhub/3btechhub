import { renderRelation } from "../relations/composition.js";
export function renderNavigationPanel(context) {
 const links=renderRelation("navigation-panel","navigation-links-section",context.renderModule,context);
 const preferences=renderRelation("navigation-panel","navigation-preferences-section",context.renderModule,context);
 return `${links}<div class="navigation-separator" role="separator" aria-orientation="horizontal"></div>${preferences}`;
}