import Header from "../areas/Header.jsx";
import Footer from "../areas/Footer.jsx";
import Home from "./pages/Home.jsx";

export default function App() {
  return (
    <div className="site-shell">
      <Header />
      <main className="page-surface">
        <Home />
      </main>
      <Footer />
    </div>
  );
}
