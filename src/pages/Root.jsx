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
    if (typeof window === "undefined") return "#/home";
    return window.location.hash || "#/home";
  });

  useEffect(() => {
    const updateRoute = () => {
      const nextUrl = window.location.hash || "#/home";
      if (!window.location.hash) {
        window.history.replaceState(null, "", "#/home");
      }
      setActiveUrl(nextUrl);
    };

    if (!window.location.hash) {
      window.history.replaceState(null, "", "#/home");
    }

    window.addEventListener("hashchange", updateRoute);
    return () => window.removeEventListener("hashchange", updateRoute);
  }, []);

  const activePage = getPageByUrl(activeUrl);
  const isHome = activePage.id === "home";

  return (
    <div className="site-shell">
      <Head />
      <Body>
        <DocumentTitle viewName={activePage.title} />
        {isHome ? <Home /> : <Account view={activePage.accountView} />}
      </Body>
      <Foot />
    </div>
  );
}
