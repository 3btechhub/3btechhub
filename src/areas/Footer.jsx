import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Slot from "../components/Slot.jsx";
import SlotItem from "../components/Slot-Item.jsx";
import NavigationMenu from "../components/Navigation-Menu.jsx";
import { DEFAULT_SLOT_CONFIG, getSlotConfig, getSlotConfigSnapshot, subscribeSlotConfig } from "../lib/Slot-Config.js";
import { supabase } from "../auth/Database.js";
import { navigate } from "../lib/Route.js";
import "./Footer.css";
export default function Foot() {
  useSyncExternalStore(subscribeSlotConfig, getSlotConfigSnapshot, () => JSON.stringify(DEFAULT_SLOT_CONFIG));
  const slotItems = getSlotConfig().footer;
  const [listPanel, setListPanel] = useState("");
  const [records, setRecords] = useState([]);
  const footerRef = useRef(null);
  useEffect(() => {
    const openList = async (event) => {
      const panel = event.detail?.panel;
      if (!["services", "products"].includes(panel)) return;
      setListPanel(panel);
      const { data, error } = await supabase.from("app_records").select("record_id,data").eq("collection", panel);
      if (!error && data) {
        const items = data.map((row) => ({ ...row.data, id: row.record_id }));
        setRecords(items);
        try { localStorage.setItem("3btechhub:manager:" + panel, JSON.stringify(items)); } catch {}
      } else {
        try { setRecords(JSON.parse(localStorage.getItem("3btechhub:manager:" + panel) || "[]")); } catch { setRecords([]); }
      }
    };
    window.addEventListener("3btechhub:footer-list-toggle", openList);
    return () => window.removeEventListener("3btechhub:footer-list-toggle", openList);
  }, []);
  useEffect(() => {
    const footer = footerRef.current;
    if (!footer) return;
    let previousY = null;
    const isOverlay = (target) => target instanceof Element && Boolean(target.closest(".footer-quick-list, .footer-navigation-panel"));
    const forwardWheel = (event) => {
      if (isOverlay(event.target)) return;
      const body = document.querySelector(".area-content");
      if (!body || !event.deltaY) return;
      event.preventDefault();
      body.scrollTop += event.deltaY;
    };
    const startTouch = (event) => {
      if (isOverlay(event.target)) { previousY = null; return; }
      previousY = event.touches[0]?.clientY ?? null;
    };
    const moveTouch = (event) => {
      if (previousY === null || isOverlay(event.target)) return;
      const currentY = event.touches[0]?.clientY;
      if (currentY === undefined) return;
      const delta = previousY - currentY;
      const body = document.querySelector(".area-content");
      if (body && delta) {
        event.preventDefault();
        body.scrollTop += delta;
      }
      previousY = currentY;
    };
    const endTouch = () => { previousY = null; };
    footer.addEventListener("wheel", forwardWheel, { passive: false });
    footer.addEventListener("touchstart", startTouch, { passive: true });
    footer.addEventListener("touchmove", moveTouch, { passive: false });
    footer.addEventListener("touchend", endTouch, { passive: true });
    footer.addEventListener("touchcancel", endTouch, { passive: true });
    return () => {
      footer.removeEventListener("wheel", forwardWheel);
      footer.removeEventListener("touchstart", startTouch);
      footer.removeEventListener("touchmove", moveTouch);
      footer.removeEventListener("touchend", endTouch);
      footer.removeEventListener("touchcancel", endTouch);
    };
  }, []);
  const title = listPanel === "services" ? "Services" : "Products";
  return <footer ref={footerRef} className="area-footer footer-area">
    <Slot columns="repeat(5, minmax(0, 1fr))" gap={8} className="area-slots">
      {slotItems.map((item) => <Slot.Cell key={item.id} type={item.type === "text" ? "title" : "icon"}><SlotItem item={item} area="footer" /></Slot.Cell>)}
    </Slot>
    {listPanel && <section className="footer-quick-list" role="dialog" aria-label={title}>
      <div className="footer-quick-list__heading"><h2>{title}</h2><button type="button" aria-label="Close list" onClick={() => setListPanel("")}>×</button></div>
      {records.length ? <ul>{records.map((record) => <li key={record.id}><button type="button" onClick={() => { setListPanel(""); navigate((listPanel === "services" ? "/content/service/" : "/content/product/") + record.id); }}>{record.name || record.title || "Untitled"}</button></li>)}</ul> : <p>No {listPanel} available.</p>}
    </section>}
    <NavigationMenu className="footer-navigation-panel" label="Navigation menu" />
  </footer>;
}