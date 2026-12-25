import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import "./standard-style.css";

createRoot(document.getElementById("app")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
