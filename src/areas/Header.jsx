import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Slot from "../components/Slot.jsx";
import SlotItem from "../components/Slot-Item.jsx";
import { DEFAULT_SLOT_CONFIG, getSlotConfig, getSlotConfigSnapshot, subscribeSlotConfig } from "../lib/Slot-Config.js";
import "./Header.css";

export default function Head() {
  useSyncExternalStore(subscribeSlotConfig, getSlotConfigSnapshot, () => JSON.stringify(DEFAULT_SLOT_CONFIG));
  const slotItems = getSlotConfig().header;
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const headerRef = useRef(null);
  useEffect(() => {
    if (!notificationsOpen) return;
    const handlePointerDown = (event) => { if (!headerRef.current?.contains(event.target)) setNotificationsOpen(false); };
    const handleKeyDown = (event) => { if (event.key === "Escape") setNotificationsOpen(false); };
    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => { document.removeEventListener("pointerdown", handlePointerDown); document.removeEventListener("keydown", handleKeyDown); };
  }, [notificationsOpen]);
  useEffect(() => {
    const toggle = () => setNotificationsOpen((open) => !open);
    window.addEventListener("3btechhub:notification-toggle", toggle);
    return () => window.removeEventListener("3btechhub:notification-toggle", toggle);
  }, []);
  return (
    <header className="area-header header-area" ref={headerRef}>
      <Slot columns={`repeat(${Math.max(1, slotItems.length)}, minmax(0, 1fr))`} gap={8} className="area-slots">
        {slotItems.map((item) => <Slot.Cell key={item.id} type={item.type === "text" ? "title" : "icon"}><SlotItem item={item} area="header" /></Slot.Cell>)}
      </Slot>
      {slotItems.some((item) => item.builtin === "notification") && notificationsOpen && (
        <section className="header-notification-panel" role="dialog" aria-label="Notification panel">
          <h2>Notifications</h2><p className="header-no-notifications">No notification</p>
        </section>
      )}
    </header>
  );
}
