import { useEffect, useState } from "react";
import "./Toast.css";

export default function Toast({ message, type = "info" }) {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const timer = window.setTimeout(() => setVisible(false), 4500);
    return () => window.clearTimeout(timer);
  }, []);

  if (!visible) return null;

  return (
    <div
      className={`app-toast app-toast--${type}`}
      role="alert"
      aria-live="assertive"
    >
      {message}
    </div>
  );
}
