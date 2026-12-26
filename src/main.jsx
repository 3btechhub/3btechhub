import React from "react";
import { createRoot } from "react-dom/client";
import { flushSync } from "react-dom";
import App from "./App.jsx";
import { AuthProvider } from "./auth/Auth.jsx";
import "./standard-style.css";
import "./lib/Appearance.js";
import { applySavedLocalization } from "./lib/Localization.js";

// Apply the locally saved language before the React application renders.
applySavedLocalization();

const root = createRoot(document.getElementById("react-root"));
flushSync(() => {
  root.render(
    <React.StrictMode>
      <AuthProvider>
        <App />
      </AuthProvider>
    </React.StrictMode>
  );
});
