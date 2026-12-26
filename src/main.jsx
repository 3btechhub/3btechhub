import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import { AuthProvider } from "./auth/Auth.jsx";
import "./standard-style.css";
import "./lib/Appearance.js";
import { applySavedLocalization } from "./lib/Localization.js";

// Mount the application shell immediately. Appearance, session, user, role,
// and route-permission checks continue in the background while Route renders
// its body skeleton.
applySavedLocalization();

createRoot(document.getElementById("app")).render(
  <React.StrictMode>
    <AuthProvider>
      <App />
    </AuthProvider>
  </React.StrictMode>
);
