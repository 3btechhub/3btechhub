import { renderParent } from "../../relations/composition.js";
export function renderSignUpForm(props) {
 return renderParent("sign-up-form",({children}) =>
  `<div class="component-panel"><form class="form-card" id="sign-up-form">${children["name-input"]||""}${children["email-input"]||""}${children["password-input"]||""}${children["form-actions"]||""}<p class="form-message" id="sign-up-form-message" role="status" aria-live="polite">${props.escapeHtml(props.authMessage||"")}</p></form></div>`,
  props.renderModule,props,{
   "name-input":()=>({formId:"sign-up-form",escapeHtml:props.escapeHtml}),
   "email-input":()=>({formId:"sign-up-form",escapeHtml:props.escapeHtml}),
   "password-input":()=>({formId:"sign-up-form",escapeHtml:props.escapeHtml}),
   "form-actions":()=>({formId:"sign-up-form",layoutHref:props.layoutHref,renderModule:props.renderModule})
  });
}