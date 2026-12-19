import { createClient } from "https://esm.sh/@supabase/supabase-js@2.89.0";

const SUPABASE_URL = "https://sburxeuxkrilbfppxylm.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_lqGGahZ0ST267jqsI3Zelg_477szacT";
const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
});

const page = document.querySelector("main")?.dataset.pageLayout || "Root";
const signInUrl = new URL("../layouts/account/sign-in/index.html", import.meta.url).href;
const signUpUrl = new URL("../layouts/account/sign-up/index.html", import.meta.url).href;
const resetPasswordUrl = new URL("../layouts/account/reset-password/index.html", import.meta.url).href;
const profileUrl = new URL("../layouts/account/profile/index.html", import.meta.url).href;

function showError(error) {
  window.alert(error?.message || "Authentication failed. Please try again.");
}

function setBusy(form, busy) {
  const button = form.querySelector('button[type="submit"]');
  if (button) {
    button.disabled = busy;
    button.setAttribute("aria-busy", String(busy));
  }
}

function revealPage(session) {
  window.__3bAuthState = { authenticated: Boolean(session), page };
  document.documentElement.classList.remove("auth-pending");
  window.dispatchEvent(new CustomEvent("3b:auth-ready", { detail: window.__3bAuthState }));
}

function wireNavigationButtons() {
  const routes = [
    ["Sign In Button", "Sign In", signInUrl],
    ["Sign Up Button", "Sign Up", signUpUrl],
    ["Reset Password Button", "Reset Password", resetPasswordUrl]
  ];
  for (const [elementName, targetPage, targetUrl] of routes) {
    if (page === targetPage) continue;
    document.querySelector('[data-element="' + elementName + '"]')?.addEventListener("click", () => {
      window.location.assign(targetUrl);
    });
  }
}

async function handleSignIn() {
  const form = document.querySelector("#sign-in-form");
  if (!form) return;
  form.addEventListener("submit", async event => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    setBusy(form, true);
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: form.elements.email.value.trim(),
        password: form.elements.password.value
      });
      if (error) throw error;
      window.location.replace(profileUrl);
    } catch (error) {
      showError(error);
      setBusy(form, false);
    }
  });
}

async function handleSignUp() {
  const form = document.querySelector("#sign-up-form");
  if (!form) return;
  form.addEventListener("submit", async event => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    setBusy(form, true);
    try {
      const { data, error } = await supabase.auth.signUp({
        email: form.elements.email.value.trim(),
        password: form.elements.password.value,
        options: {
          data: { full_name: form.elements.name.value.trim() },
          emailRedirectTo: profileUrl
        }
      });
      if (error) throw error;
      if (data.session) window.location.replace(profileUrl);
      else {
        window.alert("Account created. Confirm your email, then sign in.");
        window.location.replace(signInUrl);
      }
    } catch (error) {
      showError(error);
      setBusy(form, false);
    }
  });
}

async function handleResetPassword(session) {
  const form = document.querySelector("#reset-password-form");
  if (!form) return;

  const nameField = form.querySelector('[data-element="Name Input"]');
  const emailField = form.querySelector('[data-element="Email Input"]');
  const passwordField = form.querySelector('[data-element="Password Input"]');
  const sendButton = form.querySelector('[data-element="Send Request Button"]');

  if (session) {
    if (nameField) nameField.hidden = true;
    if (emailField) emailField.hidden = true;
    if (sendButton) sendButton.hidden = true;
    if (passwordField) {
      passwordField.hidden = false;
      passwordField.querySelector("input").required = true;
      passwordField.querySelector("input").autocomplete = "new-password";
    }
    form.addEventListener("submit", async event => {
      event.preventDefault();
      if (!form.reportValidity()) return;
      setBusy(form, true);
      try {
        const { error } = await supabase.auth.updateUser({ password: form.elements.password.value });
        if (error) throw error;
        window.alert("Password updated.");
        window.location.replace(profileUrl);
      } catch (error) {
        showError(error);
        setBusy(form, false);
      }
    });
    return;
  }

  if (passwordField) passwordField.hidden = true;
  if (nameField) nameField.hidden = true;
  if (emailField) emailField.querySelector("input").required = true;

  form.addEventListener("submit", async event => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    setBusy(form, true);
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(
        form.elements.email.value.trim(),
        { redirectTo: resetPasswordUrl }
      );
      if (error) throw error;
      window.alert("If an account exists for this email, a password reset message has been sent.");
      form.reset();
      setBusy(form, false);
    } catch (error) {
      showError(error);
      setBusy(form, false);
    }
  });
}

async function initialize() {
  try {
    const { data, error } = await supabase.auth.getSession();
    if (error) throw error;
    const session = data.session;

    if ((page === "Sign In" || page === "Sign Up") && session) {
      window.location.replace(profileUrl);
      return;
    }
    if (page === "Profile" && !session) {
      window.location.replace(signInUrl);
      return;
    }

    wireNavigationButtons();
    if (page === "Sign In") await handleSignIn();
    if (page === "Sign Up") await handleSignUp();
    if (page === "Reset Password") await handleResetPassword(session);

    revealPage(session);
    supabase.auth.onAuthStateChange((event, nextSession) => {
      if (event === "SIGNED_OUT" && page === "Profile") window.location.replace(signInUrl);
      window.__3bAuthState = { authenticated: Boolean(nextSession), page };
      window.dispatchEvent(new CustomEvent("3b:auth-ready", { detail: window.__3bAuthState }));
    });
  } catch (error) {
    console.error("Authentication initialization failed:", error);
    document.documentElement.classList.remove("auth-pending");
    showError(new Error("Authentication could not be verified. Please reload and try again."));
  }
}

window.__3bAuthReady = initialize();
