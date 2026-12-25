import { useEffect, useState } from "react";
import { useAuth } from "../auth/Auth.jsx";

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
      window.location.hash = getReturnPath();
    }
  }, [user, loading]);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSubmitting(true);

    const { error: signInError } = await signIn({ email, password });
    setSubmitting(false);

    if (signInError) {
      setError(signInError.message || "Unable to sign in.");
      return;
    }

    // AuthProvider observes the session, loads the role, then the effect above
    // returns the user to the originally requested route.
  }

  if (user) return <p role="status">Opening your requested page...</p>;

  return (
    <section aria-labelledby="sign-in-heading">
      <h2 id="sign-in-heading">Sign In</h2>
      <form onSubmit={handleSubmit}>
        <label>
          Email
          <input
            type="email"
            autoComplete="username"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />
        </label>
        <label>
          Password
          <input
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
          />
        </label>
        {error && <p role="alert">{error}</p>}
        <button type="submit" disabled={submitting}>
          {submitting ? "Signing in..." : "Sign In"}
        </button>
      </form>
    </section>
  );
}
