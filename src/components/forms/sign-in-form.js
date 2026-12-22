import { renderRelation } from "../../relations/composition.js";
export function renderSignInForm({escapeHtml,authMessage,layoutHref,renderModule}) {
 const fields=["email-input","password-input"].map(id=>renderRelation("sign-in-form",id,renderModule,{formId:"sign-in-form",escapeHtml})).join("");
 const actions=renderRelation("sign-in-form","form-actions",renderModule,{formId:"sign-in-form",layoutHref});
 return `<div class="component-panel"><form class="form-card" id="sign-in-form">${fields}${actions}<p class="form-message" id="sign-in-form-message" role="status" aria-live="polite">${escapeHtml(authMessage)}</p></form></div>`;
}