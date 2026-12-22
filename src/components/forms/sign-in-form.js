import {renderEmailInput} from "../inputs/email-input.js";
import {renderPasswordInput} from "../inputs/password-input.js";
import {renderSignInButton} from "../buttons/sign-in-button.js";
export function renderSignInForm({escapeHtml,authMessage,layoutHref}){return `<div class="component-panel"><form class="form-card" id="sign-in-form">${renderEmailInput(escapeHtml)}${renderPasswordInput("sign-in-form",escapeHtml)}<div class="form-actions">${renderSignInButton("sign-in-form",layoutHref)}</div><p class="form-message" id="sign-in-form-message" role="status" aria-live="polite">${escapeHtml(authMessage)}</p></form></div>`;}
