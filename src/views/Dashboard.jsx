import { navigate } from "../lib/useRoute.js";

export default function Dashboard() {
  return (
    <section className="view-content" data-page-controller="Root" data-view="Dashboard">
      <h1>Dashboard</h1>
      <p className="muted">Welcome to 3B Tech Hub. Choose a section to continue.</p>
      <div className="action-row">
        <button className="primary-button" onClick={() => navigate("/home")}>Open Home</button>
        <button className="secondary-button" onClick={() => navigate("/account")}>Open Account</button>
      </div>
    </section>
  );
}
