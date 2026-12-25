import { useRoute } from "../src/lib/useRoute.js";
import Account from "../src/pages/Account.jsx";
import Home from "../src/pages/Home.jsx";
import Dashboard from "../src/views/Dashboard.jsx";

export default function Body() {
  const route = useRoute();
  const isAccount = route === "/account" || route.startsWith("/account/");
  const isHome = route === "/home" || route.startsWith("/home/");

  return (
    <main className="area-surface page-surface body-surface" aria-label="Current view">
      {isAccount ? <Account /> : isHome ? <Home /> : <Dashboard />}
    </main>
  );
}
