import { useSyncExternalStore } from "react";
import Slot from "../components/Slot.jsx";
import SlotItem from "../components/Slot-Item.jsx";
import NavigationMenu from "../components/Navigation-Menu.jsx";
import { DEFAULT_SLOT_CONFIG, getSlotConfig, getSlotConfigSnapshot, subscribeSlotConfig } from "../lib/Slot-Config.js";
import "./Footer.css";

export default function Foot() {
  useSyncExternalStore(subscribeSlotConfig, getSlotConfigSnapshot, () => JSON.stringify(DEFAULT_SLOT_CONFIG));
  const slotItems = getSlotConfig().footer;
  return (
    <footer className="area-footer footer-area">
      <Slot columns={`repeat(${Math.max(1, slotItems.length)}, minmax(0, 1fr))`} gap={8} className="area-slots">
        {slotItems.map((item) => <Slot.Cell key={item.id} type={item.type === "text" ? "title" : "icon"}><SlotItem item={item} area="footer" /></Slot.Cell>)}
      </Slot>
      <NavigationMenu className="footer-navigation-panel" label="Navigation menu" />
    </footer>
  );
}
