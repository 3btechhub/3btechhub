import { renderRelation } from "../../relations/composition.js";
export function renderSignUpForm({escapeHtml,authMessage,layoutHref,renderModule}) {
 const fields=["name-input","email-input","password-input"].map(id=>renderRelation("sign-up-form",id,renderModule,{formId:"sign-up-form",escapeHtml})).join("");
 const actions=renderRelation("sign-up-form","form-actions",renderModule,{formId:"sign-up-form",layoutHref});
 return `<div class="component-panel"><form class="form-card" id="sign-up-form">${fields}${actions}<p class="form-message" id="sign-up-form-message" role="status" aria-live="polite">${escapeHtml(authMessage)}</p></form></div>`;
}