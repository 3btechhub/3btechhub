import { renderRelation } from "../relations/composition.js";
export function renderNotificationPanel(context={}) {
 return renderRelation("notification-panel","notification-empty",context.renderModule,{});
}