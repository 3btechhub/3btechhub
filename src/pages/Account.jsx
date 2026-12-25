import SignIn from "../views/SignIn.jsx";
import SignUp from "../views/SignUp.jsx";
import Profile from "../views/Profile.jsx";

const accountViews = {
  signin: SignIn,
  signup: SignUp,
  profile: Profile,
};

export default function Account({ view = "signin" }) {
  const SelectedView = accountViews[view] ?? SignIn;
  return <SelectedView />;
}
