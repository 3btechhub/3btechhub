import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Slot from "../components/Slot.jsx";
import { navigate } from "../lib/Route.js";
import { DEFAULT_SLOT_CONFIG, getSlotConfig, getSlotConfigSnapshot, subscribeSlotConfig } from "../lib/Slot-Config.js";
import "./Header.css";

function BrandMark() {
  return <span className="header-brand-mark" aria-hidden="true">3B</span>;
}

function NotificationIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function Head() {
  useSyncExternalStore(subscribeSlotConfig, getSlotConfigSnapshot, () => JSON.stringify(DEFAULT_SLOT_CONFIG));
  const slotItems = getSlotConfig().header;
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const headerRef = useRef(null);

  useEffect(() => {
    if (!notificationsOpen) return;
    const handlePointerDown = (event) => {
      if (!headerRef.current?.contains(event.target)) setNotificationsOpen(false);
    };
    const handleKeyDown = (event) => {
      if (event.key === "Escape") setNotificationsOpen(false);
    };
    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [notificationsOpen]);

  return (
    <header className="area-header header-area" ref={headerRef}>
      <Slot columns="repeat(5, minmax(0, 1fr))" gap={8} className="area-slots">
        {slotItems.map((item) => {
          if (item === "brand-mark") return (
            <Slot.Cell key={item} type="icon">
              <button className="header-icon-button header-logo-button" type="button" aria-label="Go to Home" onClick={() => navigate("/")}>
                <BrandMark />
              </button>
            </Slot.Cell>
          );
          if (item === "brand-title") return (
            <Slot.Cell key={item} type="title" colSpan={3}>
              <span className="header-brand-title">3B TECH HUB</span>
            </Slot.Cell>
          );
          if (item === "notification") return (
            <Slot.Cell key={item} type="icon">
              <button className="header-icon-button header-notification-button" type="button" aria-label="Notifications" aria-haspopup="dialog" aria-expanded={notificationsOpen} onClick={() => setNotificationsOpen((open) => !open)}>
                <NotificationIcon />
              </button>
            </Slot.Cell>
          );
          return null;
        })}
      </Slot>
      {slotItems.includes("notification") && notificationsOpen && (
        <section className="header-notification-panel" role="dialog" aria-label="Notification panel">
          <h2>Notifications</h2>
          <p className="header-no-notifications">No notification</p>
        </section>
      )}
    </header>
  );
}
