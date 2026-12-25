import { useEffect, useState } from "react";
import Head from "../areas/Head.jsx";
import Body from "../areas/Body.jsx";
import Foot from "../areas/Foot.jsx";
import DocumentTitle from "../components/Document-Title.jsx";
import Home from "./Home.jsx";
import Account from "./Account.jsx";
import { getPageByUrl } from "../data/Pages.js";

export default function Root() {
  const [activeUrl, setActiveUrl] = useState(() => {
    if (typeof window === "undefined") return "#/dashboard";
    return window.location.hash || "#/dashboard";
  });

  useEffect(() => {
    const updateRoute = () => {
      const nextUrl = window.location.hash || "#/dashboard";
      if (!window.location.hash) {
        window.history.replaceState(null, "", "#/dashboard");
      }
      setActiveUrl(nextUrl);
    };

    if (!window.location.hash) {
      window.history.replaceState(null, "", "#/dashboard");
    }

    window.addEventListener("hashchange", updateRoute);
    return () => window.removeEventListener("hashchange", updateRoute);
  }, []);

  const activePage = getPageByUrl(activeUrl);
  const isDashboard = activePage.id === "dashboard";

  return (
    <div className="site-shell">
      <Head />
      <Body>
        <DocumentTitle viewName={activePage.title} />
        {isDashboard ? <Home /> : <Account view={activePage.accountView} />}
      </Body>
      <Foot />
    </div>
  );
}
