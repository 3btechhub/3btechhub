import { renderParent } from "../relations/composition.js";
export function renderNotificationPanel(context={}) {
 return renderParent("notification-panel",({children}) =>
  children["notification-empty"] || '<div class="notification-panel-content" role="status" aria-live="polite"></div>',
  context.renderModule,context);
}