import Header from "../areas/Header.jsx";
import Footer from "../areas/Footer.jsx";
import Home from "./pages/Home.jsx";

export default function App() {
  return (
    <div className="site-shell">
      <div className="top-areas">
        <Header />
        <Footer />
      </div>
      <main className="page-surface">
        <Home />
      </main>
    </div>
  );
}
