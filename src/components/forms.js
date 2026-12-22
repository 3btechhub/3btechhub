import { renderRelation } from "../relations/composition.js";
export function renderForm(component,parentId,context) {
 if(component!=="sign-in-form" && component!=="sign-up-form") return "";
 return renderRelation(parentId,component,context.renderModule,context);
}
