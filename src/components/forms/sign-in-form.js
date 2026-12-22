import {renderEmailInput} from "../inputs/email-input.js";
import {renderPasswordInput} from "../inputs/password-input.js";
import {renderSignInButton} from "../buttons/sign-in-button.js";
import {renderSignUpButton} from "../buttons/sign-up-button.js";
export function renderSignInForm({escapeHtml,authMessage,layoutHref,formComponents}) {
 const items=formComponents["sign-in-form"]||[];
 const fields=items.filter(item=>item!=="sign-in-button").map(item=>item==="email-input"?renderEmailInput(escapeHtml):item==="password-input"?renderPasswordInput("sign-in-form",escapeHtml):"").join("");
 const actions=`<div class="form-actions">${renderSignInButton("sign-in-form",layoutHref)}${renderSignUpButton("sign-in-form",layoutHref)}</div>`;
 return `<div class="component-panel"><form class="form-card" id="sign-in-form">${fields}${actions}<p class="form-message" id="sign-in-form-message" role="status" aria-live="polite">${escapeHtml(authMessage)}</p></form></div>`;
}