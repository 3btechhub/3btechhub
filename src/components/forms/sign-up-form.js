import {renderNameInput} from "../inputs/name-input.js";
import {renderEmailInput} from "../inputs/email-input.js";
import {renderPasswordInput} from "../inputs/password-input.js";
import {renderSignUpButton} from "../buttons/sign-up-button.js";
export function renderSignUpForm({escapeHtml,authMessage,layoutHref}){return `<div class="component-panel"><form class="form-card" id="sign-up-form">${renderNameInput(escapeHtml)}${renderEmailInput(escapeHtml)}${renderPasswordInput("sign-up-form",escapeHtml)}<div class="form-actions">${renderSignUpButton("sign-up-form",layoutHref)}</div><p class="form-message" id="sign-up-form-message" role="status" aria-live="polite">${escapeHtml(authMessage)}</p></form></div>`;}
