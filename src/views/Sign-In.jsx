import { useEffect, useState } from "react";
import { useAuth } from "../auth/Auth.jsx";
import { navigate } from "../lib/Route.js";
import "./Account-Form.css";

const RETURN_PATH_KEY = "3btechhub:return-after-signin";

function getReturnPath() {
  try {
    const requestedPath = window.sessionStorage.getItem(RETURN_PATH_KEY);
    if (requestedPath && requestedPath.startsWith("/") && !requestedPath.startsWith("//")) {
      window.sessionStorage.removeItem(RETURN_PATH_KEY);
      return requestedPath;
    }
  } catch {
    // Fall back to the Dashboard when session storage is unavailable.
  }
  return "/";
}

export default function SignIn() {
  const { signIn, user, loading } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (user && !loading) {
      navigate(getReturnPath(), { replace: true });
    }
  }, [user, loading]);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const { error: signInError } = await signIn({ email, password });
      if (signInError) {
        setError(signInError.message === "Invalid login credentials"
          ? "No matching account was found. Check your email and password, or create an account with Sign Up and confirm your email if prompted."
          : (signInError.message || "Unable to sign in."));
      }
    } catch (signInError) {
      setError(signInError.message === "Invalid login credentials"
        ? "No matching account was found. Check your email and password, or create an account with Sign Up and confirm your email if prompted."
        : (signInError.message || "Unable to sign in."));
    } finally {
      setSubmitting(false);
    }
  }

  if (user) return <p role="status">Opening your requested page...</p>;

  return (
    <section className="account-form-page" aria-label="Sign in">
      <form className="account-form" onSubmit={handleSubmit}>
        <label className="account-form-field">
          Email
          <input
            type="email"
            autoComplete="username"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />
        </label>
        <label className="account-form-field">
          Password
          <input
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
          />
        </label>
        {error && <p className="account-form-message" role="alert">{error}</p>}
        <div className="account-form-actions">
          <button type="button" onClick={() => navigate("/account/signup")}>
            Sign Up
          </button>
          <button type="submit" disabled={submitting}>
            {submitting ? "Signing in..." : "Sign In"}
          </button>
        </div>
      </form>
    </section>
  );
}
