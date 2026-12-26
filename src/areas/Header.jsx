import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Slot from "../components/Slot.jsx";
import SlotItem from "../components/Slot-Item.jsx";
import { useAuth } from "../auth/Auth.jsx";
import { supabase } from "../auth/Database.js";
import { DEFAULT_SLOT_CONFIG, getSlotConfig, getSlotConfigSnapshot, subscribeSlotConfig } from "../lib/Slot-Config.js";
import "./Header.css";

export default function Head() {
  useSyncExternalStore(subscribeSlotConfig, getSlotConfigSnapshot, () => JSON.stringify(DEFAULT_SLOT_CONFIG));
  const configuredHeaderItems = getSlotConfig().header;
  const slotItems = configuredHeaderItems.some((item) => item.builtin === "brand-title")
    ? configuredHeaderItems
    : [...configuredHeaderItems, { id: "brand-title", builtin: "brand-title", label: "Brand Title", type: "text", value: "3B TECH HUB", mediaId: "", action: { type: "none" } }];
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [logoDisplayMode, setLogoDisplayMode] = useState("brand");
  const [titleDisplayMode, setTitleDisplayMode] = useState("brand");
  const { user } = useAuth();
  const headerRef = useRef(null);

  // Rotate each header slot independently without changing its grid dimensions.
  useEffect(() => {
    const timer = window.setInterval(() => {
      setLogoDisplayMode((mode) => mode === "brand" ? "avatar" : "brand");
    }, 5000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const modes = user ? ["brand", "document", "user"] : ["brand", "document"];
    setTitleDisplayMode(modes[0]);
    let index = 0;
    const timer = window.setInterval(() => {
      index = (index + 1) % modes.length;
      setTitleDisplayMode(modes[index]);
    }, 5000);
    return () => window.clearInterval(timer);
  }, [user?.id]);

  useEffect(() => {
    if (!notificationsOpen) return;
    const handlePointerDown = (event) => { if (!headerRef.current?.contains(event.target)) setNotificationsOpen(false); };
    const handleKeyDown = (event) => { if (event.key === "Escape") setNotificationsOpen(false); };
    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => { document.removeEventListener("pointerdown", handlePointerDown); document.removeEventListener("keydown", handleKeyDown); };
  }, [notificationsOpen]);
  useEffect(() => {
    if (!notificationsOpen || !user) { if (!user) setNotifications([]); return; }
    let active = true;
    supabase.from("notification_deliveries")
      .select("id,read_at,delivered_at,notification:notifications(title,message)")
      .eq("user_id", user.id)
      .order("delivered_at", { ascending: false })
      .limit(50)
      .then(({ data, error }) => { if (active && !error) setNotifications(data || []); });
    return () => { active = false; };
  }, [notificationsOpen, user?.id]);

  async function markNotificationRead(item) {
    if (item.read_at) return;
    const readAt = new Date().toISOString();
    await supabase.from("notification_deliveries").update({ read_at: readAt }).eq("id", item.id);
    setNotifications((current) => current.map((entry) => entry.id === item.id ? { ...entry, read_at: readAt } : entry));
  }

  useEffect(() => {
    const toggle = () => setNotificationsOpen((open) => !open);
    window.addEventListener("3btechhub:notification-toggle", toggle);
    return () => window.removeEventListener("3btechhub:notification-toggle", toggle);
  }, []);
  return (
    <header className="area-header header-area" ref={headerRef}>
      <Slot columns="repeat(5, minmax(0, 1fr))" gap={8} className="area-slots">
        {slotItems.map((item) => <Slot.Cell key={item.id} type={item.type === "text" ? "title" : "icon"} colSpan={item.builtin === "brand-title" ? 3 : undefined}><SlotItem item={item} area="header" user={user} displayMode={item.builtin === "brand-mark" ? logoDisplayMode : item.builtin === "brand-title" ? titleDisplayMode : undefined} /></Slot.Cell>)}
      </Slot>
      {notificationsOpen && (
        <section className="header-notification-panel" role="dialog" aria-label="Notification panel">
          <h2>Notifications</h2>{notifications.length ? notifications.map((item) => <article key={item.id} className="header-notification-item" onClick={() => markNotificationRead(item)}><strong>{item.notification?.title || "Notification"}</strong><p>{item.notification?.message || ""}</p><small>{item.read_at ? "Read" : "Unread"}</small></article>) : <p className="header-no-notifications">No notification</p>}
        </section>
      )}
    </header>
  );
}
