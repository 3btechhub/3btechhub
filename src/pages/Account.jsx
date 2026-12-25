import SignIn from "../views/SignIn.jsx";
import SignUp from "../views/SignUp.jsx";
import Profile from "../views/Profile.jsx";

const accountViews = {
  signin: SignIn,
  signup: SignUp,
  profile: Profile,
};

function getActiveAccountView() {
  if (typeof window === "undefined") return "signin";

  const route = window.location.hash.replace(/^#\/account\/?/, "");
  return route || "signin";
}

export default function Account() {
  const activeView = getActiveAccountView();
  const SelectedView = accountViews[activeView] ?? SignIn;

  return <SelectedView />;
}
