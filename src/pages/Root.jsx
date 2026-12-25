import Header from "../../areas/Header.jsx";
import Body from "../../areas/Body.jsx";
import Footer from "../../areas/Footer.jsx";

export default function Root() {
  return (
    <div className="site-shell" data-page-controller="Root">
      <Header />
      <Body />
      <Footer />
    </div>
  );
}
