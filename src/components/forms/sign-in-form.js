import {renderEmailInput} from "../inputs/email-input.js";
import {renderPasswordInput} from "../inputs/password-input.js";
import {renderSignInButton} from "../buttons/sign-in-button.js";
export function renderSignInForm({escapeHtml,authMessage,layoutHref,formComponents}) {
 const items=formComponents["sign-in-form"]||[];
 const content=items.map(item=>item==="email-input"?renderEmailInput(escapeHtml):item==="password-input"?renderPasswordInput("sign-in-form",escapeHtml):item==="sign-in-button"?renderSignInButton("sign-in-form",layoutHref):"").join("");
 return `<div class="component-panel"><form class="form-card" id="sign-in-form">${content}<p class="form-message" id="sign-in-form-message" role="status" aria-live="polite">${escapeHtml(authMessage)}</p></form></div>`;
}
