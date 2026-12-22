import { renderRelation } from "../relations/composition.js";
export function renderForm(component,context) {
 if(component!=="sign-in-form" && component!=="sign-up-form") return "";
 return renderRelation("account-page",component,context.renderModule,context);
}