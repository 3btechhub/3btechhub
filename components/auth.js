import { createClient } from "https://esm.sh/@supabase/supabase-js@2.89.0";

const SUPABASE_URL = "https://sburxeuxkrilbfppxylm.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_lqGGahZ0ST267jqsI3Zelg_477szacT";
const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true
  }
});

const page = document.querySelector("[data-page-id]")?.dataset.pageId;
const route = (relativePath) => new URL(relativePath, window.location.href).href;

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

async function handleSignIn() {
  const form = document.querySelector("#sign-in-form");
  if (!form) return;

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!form.reportValidity()) return;

    const email = form.elements.email.value.trim();
    const password = form.elements.password.value;
    setBusy(form, true);

    try {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;
      window.location.replace(route("../profile/index.html"));
    } catch (error) {
      showError(error);
    } finally {
      setBusy(form, false);
    }
  });
}

async function handleSignUp() {
  const form = document.querySelector("#sign-up-form");
  if (!form) return;

  form.addEventListener("submit", async (event) => {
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
        options: {
          data: { full_name: name },
          emailRedirectTo: route("../profile/index.html")
        }
      });
      if (error) throw error;

      if (data.session) {
        window.location.replace(route("../profile/index.html"));
      } else {
        window.alert("Account created. Check your email and confirm your address before signing in.");
      }
    } catch (error) {
      showError(error);
    } finally {
      setBusy(form, false);
    }
  });
}

async function loadProfile() {
  const { data: userResult, error: userError } = await supabase.auth.getUser();
  if (userError || !userResult.user) {
    window.location.replace(route("../sign-in/index.html"));
    return;
  }

  const user = userResult.user;
  const { data: profile, error } = await supabase
    .from("profiles")
    .select("name, avatar_url, role")
    .eq("id", user.id)
    .single();

  if (error) {
    showError(error);
    return;
  }

  const name = profile.name || user.user_metadata?.full_name || "—";
  const nameDisplay = document.querySelector('[data-profile-field="name"]');
  const emailDisplay = document.querySelector('[data-profile-field="email"]');
  const roleDisplay = document.querySelector('[data-profile-field="role"]');
  const avatarDisplay = document.querySelector('[data-placement-id="Profile Avatar Display"]');

  if (nameDisplay) nameDisplay.textContent = name;
  if (emailDisplay) emailDisplay.textContent = user.email || "—";
  if (roleDisplay) roleDisplay.textContent = profile.role || "Member";

  if (avatarDisplay) {
    avatarDisplay.replaceChildren();
    if (profile.avatar_url) {
      const image = document.createElement("img");
      image.src = profile.avatar_url;
      image.alt = "Profile avatar";
      image.referrerPolicy = "no-referrer";
      avatarDisplay.append(image);
    } else {
      avatarDisplay.textContent = [...name.trim()][0]?.toUpperCase() || "—";
      avatarDisplay.setAttribute("aria-label", "Profile avatar");
    }
  }
}

if (page === "Sign In") await handleSignIn();
if (page === "Sign Up") await handleSignUp();
if (page === "Profile") await loadProfile();
