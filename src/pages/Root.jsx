import { useState } from "react";
import Head from "../areas/Header.jsx";
import Body from "../areas/Body.jsx";
import Foot from "../areas/Footer.jsx";
import Route from "../lib/Route.js";

function StartupSkeleton() {
  return (
    <div className="app-startup-skeleton" role="status" aria-label="Loading application" aria-live="polite" aria-busy="true">
      <header className="app-startup-panel app-startup-header" aria-hidden="true">
        <span className="app-startup-block" />
        <span className="app-startup-bar app-startup-brand" />
        <span className="app-startup-block" />
      </header>
      <main className="app-startup-panel app-startup-content" aria-hidden="true">
        <span className="app-startup-bar app-startup-title" />
        <span className="app-startup-bar app-startup-subtitle" />
        <section className="app-startup-grid">
          {Array.from({ length: 8 }, (_, index) => (
            <div className="app-startup-card" key={index}>
              <span className="app-startup-block" />
              <span className="app-startup-bar app-startup-wide" />
              <span className="app-startup-bar app-startup-short" />
            </div>
          ))}
        </section>
      </main>
      <footer className="app-startup-panel app-startup-footer" aria-hidden="true">
        {Array.from({ length: 5 }, (_, index) => <span className="app-startup-block" key={index} />)}
      </footer>
    </div>
  );
}

export default function Root() {
  const [startupReady, setStartupReady] = useState(false);

  return (
    <div className="site-shell">
      <Head />
      <Body>
        <Route onReady={setStartupReady} />
      </Body>
      <Foot />
      {!startupReady && <StartupSkeleton />}
    </div>
  );
}
