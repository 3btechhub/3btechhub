import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import { AuthProvider } from "./auth/Auth.jsx";
import "./standard-style.css";
import "./lib/Appearance.js";

createRoot(document.getElementById("app")).render(
  <React.StrictMode>
    <AuthProvider>
      <App />
    </AuthProvider>
  </React.StrictMode>
);
