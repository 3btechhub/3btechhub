import {renderSignInForm} from "./forms/sign-in-form.js";
import {renderSignUpForm} from "./forms/sign-up-form.js";
export function renderForm(component,context){if(component==="sign-in-form")return renderSignInForm(context);if(component==="sign-up-form")return renderSignUpForm(context);return "";}
