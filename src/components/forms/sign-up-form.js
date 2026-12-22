import {renderNameInput} from "../inputs/name-input.js";
import {renderEmailInput} from "../inputs/email-input.js";
import {renderPasswordInput} from "../inputs/password-input.js";
import {renderSignInButton} from "../buttons/sign-in-button.js";
import {renderSignUpButton} from "../buttons/sign-up-button.js";
export function renderSignUpForm({escapeHtml,authMessage,layoutHref,formComponents}) {
 const items=formComponents["sign-up-form"]||[];
 const fields=items.filter(item=>item!=="sign-up-button").map(item=>item==="name-input"?renderNameInput(escapeHtml):item==="email-input"?renderEmailInput(escapeHtml):item==="password-input"?renderPasswordInput("sign-up-form",escapeHtml):"").join("");
 const actions=`<div class="form-actions">${renderSignInButton("sign-up-form",layoutHref)}${renderSignUpButton("sign-up-form",layoutHref)}</div>`;
 return `<div class="component-panel"><form class="form-card" id="sign-up-form">${fields}${actions}<p class="form-message" id="sign-up-form-message" role="status" aria-live="polite">${escapeHtml(authMessage)}</p></form></div>`;
}