import { useState } from "react";
import { useAuth } from "../auth/Auth.jsx";
import "./Account-Form.css";

export default function SignUp() {
  const { signUp } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setMessage("");
    setSubmitting(true);

    try {
      const { data, error: signUpError } = await signUp({
        email,
        password,
        displayName: name,
      });

      if (signUpError) {
        setError(signUpError.message || "Unable to sign up.");
      } else if (data?.session) {
        setMessage("Your account has been created.");
      } else {
        setMessage("Your account has been created. Check your email to confirm your account.");
      }
    } catch (signUpError) {
      setError(signUpError.message || "Unable to sign up.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="account-form-page" aria-label="Sign up">
      <form className="account-form" onSubmit={handleSubmit}>
        <label className="account-form-field">
          Name
          <input
            type="text"
            autoComplete="name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            required
          />
        </label>
        <label className="account-form-field">
          Email
          <input
            type="email"
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />
        </label>
        <label className="account-form-field">
          Password
          <input
            type="password"
            autoComplete="new-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
          />
        </label>
        {error && <p className="account-form-message" role="alert">{error}</p>}
        {message && <p className="account-form-message" role="status">{message}</p>}
        <div className="account-form-actions">
          <button type="button" onClick={() => { window.location.hash = "/account/signin"; }}>
            Sign In
          </button>
          <button type="submit" disabled={submitting}>
            {submitting ? "Signing up..." : "Sign Up"}
          </button>
        </div>
      </form>
    </section>
  );
}
