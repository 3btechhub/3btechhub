import { useAuth } from "../src/auth/AuthProvider.jsx";

export default function Header() {
  const { user } = useAuth();

  return (
    <header className="area-surface header-surface" aria-label="Site header">
      <div className="header-content">
        <a className="brand" href="#/">3B Tech Hub</a>
        <nav className="main-nav" aria-label="Main navigation">
          <a href="#/">Dashboard</a>
          <a href="#/home">Home</a>
          <a href="#/account">{user ? "Profile" : "Sign In"}</a>
        </nav>
      </div>
    </header>
  );
}
