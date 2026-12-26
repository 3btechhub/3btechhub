import React from "react";
import { createRoot } from "react-dom/client";
import { flushSync } from "react-dom";
import App from "./App.jsx";
import { AuthProvider } from "./auth/Auth.jsx";
import "./standard-style.css";
import "./lib/Appearance.js";
import { applySavedLocalization } from "./lib/Localization.js";

// Apply locally saved language, then synchronously replace the static HTML
// startup skeleton with the React shell. This prevents an empty #app frame
// between the HTML splash and the first React paint.
applySavedLocalization();

const root = createRoot(document.getElementById("app"));
flushSync(() => {
  root.render(
    <React.StrictMode>
      <AuthProvider>
        <App />
      </AuthProvider>
    </React.StrictMode>
  );
});
