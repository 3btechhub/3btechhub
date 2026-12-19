import { createClient } from "https://esm.sh/@supabase/supabase-js@2.89.0";

const SUPABASE_URL = "https://sburxeuxkrilbfppxylm.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_lqGGahZ0ST267jqsI3Zelg_477szacT";
const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
});

const page = document.querySelector("[data-page-id]")?.dataset.pageId || "Root";
const loginUrl = new URL("../layouts/profile/login/index.html", import.meta.url).href;
const createUrl = new URL("../layouts/profile/create/index.html", import.meta.url).href;
const forgotUrl = new URL("../layouts/profile/forgot/index.html", import.meta.url).href;
const profileUrl = new URL("../layouts/profile/index.html", import.meta.url).href;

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

async function handleLogin() {
  const form = document.querySelector("#login-form");
  if (!form) return;
  form.addEventListener("submit", async event => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    const email = form.elements.email.value.trim();
    const password = form.elements.password.value;
    setBusy(form, true);
    try {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;
      window.location.replace(profileUrl);
    } catch (error) {
      showError(error);
      setBusy(form, false);
    }
  });
}

async function handleCreate() {
  const form = document.querySelector("#create-form");
  if (!form) return;
  form.addEventListener("submit", async event => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    const name = form.elements.name.value.trim();
    const email = form.elements.email.value.trim();
    const password = form.elements.password.value;
    setBusy(form, true);
    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { full_name: name }, emailRedirectTo: profileUrl }
      });
      if (error) throw error;
      if (data.session) window.location.replace(profileUrl);
      else window.location.replace(loginUrl + "?status=confirm-email");
    } catch (error) {
      showError(error);
      setBusy(form, false);
    }
  });
}


async function handleForgot(session) {
  const requestForm = document.querySelector("#forgot-form");
  const resetForm = document.querySelector("#reset-password-form");

  if (session) {
    if (requestForm) requestForm.hidden = true;
    if (resetForm) {
      resetForm.hidden = false;
      resetForm.addEventListener("submit", async event => {
        event.preventDefault();
        if (!resetForm.reportValidity()) return;
        const password = resetForm.elements.password.value;
        setBusy(resetForm, true);
        try {
          const { error } = await supabase.auth.updateUser({ password });
          if (error) throw error;
          window.alert("Password updated.");
          window.location.replace(profileUrl);
        } catch (error) {
          showError(error);
          setBusy(resetForm, false);
        }
      }, { once: true });
    }
    return;
  }

  if (!requestForm) return;
  if (resetForm) resetForm.hidden = true;
  requestForm.hidden = false;
  requestForm.addEventListener("submit", async event => {
    event.preventDefault();
    if (!requestForm.reportValidity()) return;
    const email = requestForm.elements.email.value.trim();
    setBusy(requestForm, true);
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: forgotUrl });
      if (error) throw error;
      window.alert("If an account exists for this email, a password reset message has been sent.");
      requestForm.reset();
      setBusy(requestForm, false);
    } catch (error) {
      showError(error);
      setBusy(requestForm, false);
    }
  }, { once: true });
}

async function loadProfile(user) {
  const { data: profile, error } = await supabase
    .from("profiles")
    .select("name, avatar_url, role")
    .eq("id", user.id)
    .maybeSingle();

  const name = profile?.name || user.user_metadata?.full_name
    || user.user_metadata?.name || user.email?.split("@")[0] || "—";

  const nameDisplay = document.querySelector('[data-profile-field="name"]');
  const emailDisplay = document.querySelector('[data-profile-field="email"]');
  const roleDisplay = document.querySelector('[data-profile-field="role"]');
  const avatarDisplay = document.querySelector('[data-placement-id="Profile Avatar Display"]');

  if (nameDisplay) nameDisplay.textContent = name;
  if (emailDisplay) emailDisplay.textContent = user.email || "—";
  if (roleDisplay) roleDisplay.textContent = profile?.role || "—";

  if (avatarDisplay) {
    avatarDisplay.replaceChildren();
    avatarDisplay.setAttribute("aria-label", "Profile picture");
    const fallback = () => {
      const svgNS = "http://www.w3.org/2000/svg";
      const svg = document.createElementNS(svgNS, "svg");
      svg.setAttribute("viewBox", "0 0 64 64");
      svg.setAttribute("aria-hidden", "true");
      svg.setAttribute("focusable", "false");
      const head = document.createElementNS(svgNS, "circle");
      head.setAttribute("cx", "32");
      head.setAttribute("cy", "21");
      head.setAttribute("r", "12");
      const shoulders = document.createElementNS(svgNS, "path");
      shoulders.setAttribute("d", "M9 59c1-14 10-22 23-22s22 8 23 22");
      shoulders.setAttribute("stroke-linecap", "round");
      shoulders.setAttribute("stroke-linejoin", "round");
      svg.append(head, shoulders);
      svg.setAttribute("fill", "currentColor");
      shoulders.setAttribute("fill", "none");
      shoulders.setAttribute("stroke", "currentColor");
      shoulders.setAttribute("stroke-width", "5");
      avatarDisplay.replaceChildren(svg);
      avatarDisplay.setAttribute("aria-label", "Default human avatar");
    };
    if (profile?.avatar_url) {
      const image = document.createElement("img");
      image.src = profile.avatar_url;
      image.alt = name + " profile picture";
      image.referrerPolicy = "no-referrer";
      image.addEventListener("error", fallback, { once: true });
      avatarDisplay.append(image);
    } else {
      fallback();
    }
  }

  const editNameButton = document.querySelector('[data-placement-id="Profile Edit Name Button"]');
  const signOutButton = document.querySelector('[data-placement-id="Profile Sign Out Button"]');

  let nameInput = null;
  let editingName = false;
  let originalName = nameDisplay?.textContent || "";

  const finishNameEdit = updatedName => {
    if (nameDisplay && nameInput) {
      nameDisplay.textContent = updatedName;
      nameInput.replaceWith(nameDisplay);
    }
    originalName = updatedName;
    nameInput = null;
    editingName = false;
    if (editNameButton) editNameButton.textContent = "Edit Name";
    if (signOutButton) {
      signOutButton.textContent = "Sign Out";
      signOutButton.removeAttribute("data-editing");
    }
  };

  if (editNameButton && nameDisplay && signOutButton) {
    editNameButton.addEventListener("click", () => {
      if (editingName) {
        finishNameEdit(originalName);
        return;
      }
      editingName = true;
      originalName = nameDisplay.textContent;
      nameInput = document.createElement("input");
      nameInput.type = "text";
      nameInput.value = originalName;
      nameInput.autocomplete = "name";
      nameInput.setAttribute("aria-label", "Name");
      nameInput.setAttribute("data-profile-name-input", "");
      nameDisplay.replaceWith(nameInput);
      editNameButton.textContent = "Cancel";
      signOutButton.textContent = "Save";
      signOutButton.setAttribute("data-editing", "true");
      nameInput.focus();
      nameInput.select();
    });

    signOutButton.addEventListener("click", async () => {
      if (editingName) {
        const updatedName = nameInput.value.trim();
        if (!updatedName) {
          window.alert("Name cannot be empty.");
          nameInput.focus();
          return;
        }
        signOutButton.disabled = true;
        editNameButton.disabled = true;
        try {
          const { error: updateError } = await supabase
            .from("profiles")
            .update({ name: updatedName })
            .eq("id", user.id);
          if (updateError) throw updateError;
          finishNameEdit(updatedName);
          // The generic human avatar remains the fallback when no profile picture exists.
        } catch (updateError) {
          showError(updateError);
          nameInput?.focus();
        } finally {
          signOutButton.disabled = false;
          editNameButton.disabled = false;
        }
        return;
      }

      signOutButton.disabled = true;
      const { error: signOutError } = await supabase.auth.signOut();
      if (signOutError) {
        showError(signOutError);
        signOutButton.disabled = false;
        return;
      }
      window.location.replace(loginUrl);
    });
  }

  if (error) {
    console.error("Profile data could not be loaded:", error);
    window.__3bProfileLoadError = true;
  }
}

async function initialize() {
  try {
    const { data, error } = await supabase.auth.getSession();
    if (error) throw error;
    const session = data.session;

    if ((page === "Login" || page === "Create") && session) {
      window.location.replace(profileUrl);
      return;
    }

    if (page === "Profile") {
      if (!session) {
        window.location.replace(loginUrl);
        return;
      }
      const { data: userData, error: userError } = await supabase.auth.getUser();
      if (userError || !userData.user) {
        window.location.replace(loginUrl);
        return;
      }
      await loadProfile(userData.user);
    }

    if (page === "Login") await handleLogin();
    if (page === "Create") await handleCreate();
    if (page === "Forgot") await handleForgot(session);
    revealPage(session);

    if (page === "Login" && new URLSearchParams(location.search).get("status") === "confirm-email") {
      window.alert("Account created. Confirm your email, then sign in.");
    }
    if (window.__3bProfileLoadError) {
      window.alert("Your account is signed in, but profile details could not be fully loaded.");
    }

    supabase.auth.onAuthStateChange((event, nextSession) => {
      if (event === "SIGNED_OUT" && page === "Profile") window.location.replace(loginUrl);
      else if (event === "SIGNED_IN" && (page === "Login" || page === "Create" || page === "Forgot")) window.location.replace(profileUrl);
      window.__3bAuthState = { authenticated: Boolean(nextSession), page };
      window.dispatchEvent(new CustomEvent("3b:auth-ready", { detail: window.__3bAuthState }));
    });
  } catch (error) {
    console.error("Authentication initialization failed:", error);
    document.documentElement.classList.remove("auth-pending");
    window.alert("Authentication could not be verified. Please reload and try again.");
  }
}

window.__3bAuthReady = initialize();
