import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { supabase } from "./Database.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [role, setRole] = useState("Visitor");
  const [roleLoading, setRoleLoading] = useState(false);

  useEffect(() => {
    let active = true;

    const applySession = (nextSession) => {
      setRole("Visitor");
      setRoleLoading(Boolean(nextSession?.user?.id));
      setSession(nextSession);
      setLoading(false);
    };

    const { data } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (active) applySession(nextSession);
    });

    supabase.auth.getSession().then(({ data: sessionData, error }) => {
      if (!active) return;
      if (!error) applySession(sessionData.session);
      else setLoading(false);
    });

    return () => {
      active = false;
      data.subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    let active = true;
    const userId = session?.user?.id;

    if (!userId) {
      setRole("Visitor");
      setRoleLoading(false);
      return () => { active = false; };
    }

    setRoleLoading(true);
    supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", userId)
      .maybeSingle()
      .then(({ data: roleRecord, error }) => {
        if (!active) return;
        setRole(error ? "Visitor" : roleRecord?.role ?? "Visitor");
        setRoleLoading(false);
      });

    return () => { active = false; };
  }, [session?.user?.id]);

  const value = useMemo(() => ({
    session,
    user: session?.user ?? null,
    role,
    loading: loading || roleLoading,
    signIn: async ({ email, password }) => {
      const result = await supabase.auth.signInWithPassword({ email: email.trim().toLowerCase(), password });
      if (!result.error && result.data.user) {
        await supabase.from("activity_events").insert({ user_id: result.data.user.id, user_email: result.data.user.email, action: "Sign In", route: "/account/signin" });
      }
      return result;
    },
    signUp: ({ email, password, displayName }) =>
      supabase.auth.signUp({
        email,
        password,
        options: {
          data: { display_name: displayName },
          emailRedirectTo: window.location.origin,
        },
      }),
    updateDisplayName: (displayName) =>
      supabase.auth.updateUser({ data: { display_name: displayName } }),
    signOut: async () => {
      if (session?.user?.id) {
        await supabase.from("activity_events").insert({
          user_id: session.user.id,
          user_email: session.user.email,
          action: "Sign Out",
          route: window.location.hash.replace(/^#/, "") || "/",
        });
      }
      return supabase.auth.signOut();
    },
  }), [session, role, loading, roleLoading]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
}
