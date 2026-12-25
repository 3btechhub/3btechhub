import Head from "../areas/Head.jsx";
import Body from "../areas/Body.jsx";
import Foot from "../areas/Foot.jsx";
import DocumentTitle from "../components/Document-Title.jsx";
import Home from "./Home.jsx";
import Account from "./Account.jsx";

const viewTitles = {
  dashboard: "Dashboard",
  overview: "Overview",
  list: "List View",
  detail: "Detail View",
  signin: "Sign In",
  signup: "Sign Up",
  profile: "Profile",
};

export default function Root({ page = "home", accountView = "signin" }) {
  const isAccountPage = page === "account";
  const activeView = isAccountPage ? accountView : "dashboard";
  const title = viewTitles[activeView] ?? "Dashboard";

  return (
    <div className="site-shell">
      <Head />
      <Body>
        <DocumentTitle viewName={title} />
        {isAccountPage ? <Account view={accountView} /> : <Home />}
      </Body>
      <Foot />
    </div>
  );
}
