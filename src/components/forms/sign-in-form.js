import { renderParent } from "../../relations/composition.js";
export function renderSignInForm(props) {
 return renderParent("sign-in-form",({children}) =>
  `<div class="component-panel"><form class="form-card" id="sign-in-form">${children["email-input"]||""}${children["password-input"]||""}${children["form-actions"]||""}<p class="form-message" id="sign-in-form-message" role="status" aria-live="polite">${props.escapeHtml(props.authMessage||"")}</p></form></div>`,
  props.renderModule,props,{
   "email-input":()=>({formId:"sign-in-form",escapeHtml:props.escapeHtml}),
   "password-input":()=>({formId:"sign-in-form",escapeHtml:props.escapeHtml}),
   "form-actions":()=>({formId:"sign-in-form",layoutHref:props.layoutHref,renderModule:props.renderModule})
  });
}