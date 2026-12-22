import { renderRelation } from "../relations/composition.js";
export function renderFormActions({formId,layoutHref,renderModule}) {
 const signIn=renderRelation("form-actions","sign-in-button",renderModule,{formId,layoutHref});
 const signUp=renderRelation("form-actions","sign-up-button",renderModule,{formId,layoutHref});
 return `<div class="form-actions">${signIn}${signUp}</div>`;
}