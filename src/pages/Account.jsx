import { useState } from "react";
import { useAuth } from "../auth/AuthProvider.jsx";
import { navigate, useRoute } from "../lib/useRoute.js";

export default function Account() {
  const { user, loading, signIn, signUp, signOut } = useAuth();
  const route = useRoute();
  const isSignUpRoute = route === "/account/signup";
  const [mode, setMode] = useState(isSignUpRoute ? "signup" : "signin");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  if (loading) {
    return <section className="view-content" data-page-controller="Account"><p>Checking account session…</p></section>;
  }

  if (user) {
    const displayName = user.user_metadata?.display_name || user.email;
    return (
      <section className="view-content" data-page-controller="Account" data-view="Profile">
        <h1>Profile</h1>
        <div className="profile-card">
          <div className="avatar" aria-hidden="true">{(displayName || "U").slice(0, 1).toUpperCase()}</div>
          <h2>{displayName}</h2>
          <p>{user.email}</p>
          <small>Authenticated with Supabase</small>
          <button
            className="secondary-button"
            onClick={async () => {
              setError("");
              const result = await signOut();
              if (result.error) setError(result.error.message);
              else navigate("/account/signin");
            }}
          >
            Sign Out
          </button>
          {error && <p className="form-error" role="alert">{error}</p>}
        </div>
      </section>
    );
  }

  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    setMessage("");
    const result = mode === "signup"
      ? await signUp({ email, password, displayName: name })
      : await signIn({ email, password });
    setBusy(false);

    if (result.error) {
      setError(result.error.message);
      return;
    }

    if (mode === "signup" && !result.data?.session) {
      setMessage("Registration received. Check your email to confirm the account, then sign in.");
      return;
    }

    navigate("/account");
  };

  const changeMode = (nextMode) => {
    setMode(nextMode);
    setError("");
    setMessage("");
    navigate(nextMode === "signup" ? "/account/signup" : "/account/signin");
  };

  return (
    <section className="view-content auth-view" data-page-controller="Account" data-view={mode === "signup" ? "Sign Up" : "Sign In"}>
      <h1>{mode === "signup" ? "Sign Up" : "Sign In"}</h1>
      <p className="muted">{mode === "signup" ? "Create your 3B Tech Hub account." : "Sign in to access your profile."}</p>
      <form className="auth-form" onSubmit={submit}>
        {mode === "signup" && (
          <label>
            Display name
            <input autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} required />
          </label>
        )}
        <label>
          Email
          <input type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} required />
        </label>
        <label>
          Password
          <input type="password" autoComplete={mode === "signup" ? "new-password" : "current-password"} minLength={6} value={password} onChange={(event) => setPassword(event.target.value)} required />
        </label>
        {error && <p className="form-error" role="alert">{error}</p>}
        {message && <p className="form-success" role="status">{message}</p>}
        <button className="primary-button" type="submit" disabled={busy}>
          {busy ? "Please wait…" : mode === "signup" ? "Create Account" : "Sign In"}
        </button>
      </form>
      <p className="auth-switch">
        {mode === "signup" ? "Already have an account?" : "Don't have an account?"}{" "}
        <button className="text-button" onClick={() => changeMode(mode === "signup" ? "signin" : "signup")}>
          {mode === "signup" ? "Sign In" : "Sign Up"}
        </button>
      </p>
    </section>
  );
}
