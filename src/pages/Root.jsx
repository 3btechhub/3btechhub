import Head from "../areas/Head.jsx";
import Body from "../areas/Body.jsx";
import Foot from "../areas/Foot.jsx";
import Home from "./Home.jsx";
import Account from "./Account.jsx";

export default function Root({ page = "home", accountView = "signin" }) {
  const Page = page === "account" ? Account : Home;

  return (
    <div className="site-shell">
      <Head />
      <Body>
        {Page === Account ? <Account view={accountView} /> : <Home />}
      </Body>
      <Foot />
    </div>
  );
}
