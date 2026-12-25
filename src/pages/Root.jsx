import Head from "../areas/Header.jsx";
import Body from "../areas/Body.jsx";
import Foot from "../areas/Footer.jsx";
import Route from "../lib/Route.js";

export default function Root() {
  return (
    <div className="site-shell">
      <Head />
      <Body>
        <Route />
      </Body>
      <Foot />
    </div>
  );
}
