/**
 * Framework-independent Supabase authentication controller.
 * Preserves the existing session, role, activity-log and auth behaviours.
 */

import { createStore } from "./store.js";

export function createAuthController(supabase) {
  const store = createStore({
    session: null,
    user: null,
    role: "Visitor",
    loading: true,
    roleLoading: false,
  });

  let authSubscription = null;
  let generation = 0;

  function applySession(session) {
    generation += 1;
    store.setState((state) => ({
      ...state,
      session,
      user: session?.user ?? null,
      role: "Visitor",
      loading: false,
      roleLoading: Boolean(session?.user?.id),
    }));
    loadRole(session?.user?.id, generation);
  }

  async function loadRole(userId, requestGeneration) {
    if (!userId) {
      store.setState((state) => ({ ...state, role: "Visitor", roleLoading: false }));
      return;
    }

    const { data, error } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", userId)
      .maybeSingle();

    if (requestGeneration !== generation) return;
    store.setState((state) => ({
      ...state,
      role: error ? "Visitor" : (data?.role ?? "Visitor"),
      roleLoading: false,
    }));
  }

  async function initialize() {
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      applySession(session);
    });
    authSubscription = data.subscription;

    const { data: sessionData, error } = await supabase.auth.getSession();
    if (!error) applySession(sessionData.session);
    else store.setState((state) => ({ ...state, loading: false }));
  }

  async function signIn({ email, password }) {
    const result = await supabase.auth.signInWithPassword({
      email: email.trim().toLowerCase(),
      password,
    });

    if (!result.error && result.data.user) {
      await supabase.from("activity_events").insert({
        user_id: result.data.user.id,
        user_email: result.data.user.email,
        action: "Sign In",
        route: "/account/signin",
      });
    }
    return result;
  }

  function signUp({ email, password, displayName }) {
    return supabase.auth.signUp({
      email,
      password,
      options: {
        data: { display_name: displayName },
        emailRedirectTo: window.location.origin,
      },
    });
  }

  function updateDisplayName(displayName) {
    return supabase.auth.updateUser({ data: { display_name: displayName } });
  }

  async function signOut() {
    const { user } = store.getState();
    if (user?.id) {
      await supabase.from("activity_events").insert({
        user_id: user.id,
        user_email: user.email,
        action: "Sign Out",
        route: window.location.hash.replace(/^#/, "") || "/",
      });
    }
    return supabase.auth.signOut();
  }

  function destroy() {
    generation += 1;
    authSubscription?.unsubscribe();
    authSubscription = null;
  }

  return Object.freeze({
    getState: store.getState,
    subscribe: store.subscribe,
    initialize,
    signIn,
    signUp,
    updateDisplayName,
    signOut,
    destroy,
  });
}
