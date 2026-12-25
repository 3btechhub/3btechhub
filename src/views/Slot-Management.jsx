import { useMemo, useState, useSyncExternalStore } from "react";
import {
  DEFAULT_SLOT_CONFIG,
  getSlotConfig,
  getSlotConfigSnapshot,
  resetSlotConfig,
  saveSlotConfig,
  subscribeSlotConfig,
} from "../lib/Slot-Config.js";
import "./Slot-Management.css";

const CATALOG = {
  header: [
    { id: "brand-mark", label: "Brand Logo", type: "Icon" },
    { id: "brand-title", label: "Brand Title", type: "Title" },
    { id: "notification", label: "Notification", type: "Icon" },
  ],
  footer: [
    { id: "home", label: "Home", type: "Icon" },
    { id: "account", label: "Account", type: "Icon" },
    { id: "root", label: "Root", type: "Icon" },
    { id: "navigation", label: "Navigation Menu", type: "Icon" },
  ],
};

function SlotSection({ area, title, items, onChange }) {
  const available = CATALOG[area].filter((item) => !items.includes(item.id));
  const [addId, setAddId] = useState("");

  const addItem = () => {
    if (!addId || items.includes(addId)) return;
    onChange([...items, addId]);
    setAddId("");
  };

  const moveItem = (index, direction) => {
    const next = [...items];
    const target = index + direction;
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target], next[index]];
    onChange(next);
  };

  return (
    <section className="slot-manager-section">
      <h2>{title}</h2>
      <p className="slot-manager-description">বর্তমানে স্লটে থাকা উপাদানগুলো যোগ, বাদ অথবা ক্রম পরিবর্তন করুন।</p>
      {items.length ? (
        <ol className="slot-manager-list">
          {items.map((id, index) => {
            const item = CATALOG[area].find((entry) => entry.id === id);
            if (!item) return null;
            return (
              <li className="slot-manager-item" key={id}>
                <div className="slot-manager-item-info">
                  <span className="slot-manager-item-name">{item.label}</span>
                  <span className="slot-manager-item-type">{item.type}</span>
                </div>
                <div className="slot-manager-item-actions">
                  <button type="button" onClick={() => moveItem(index, -1)} disabled={index === 0} aria-label={item.label + " move up"}>↑</button>
                  <button type="button" onClick={() => moveItem(index, 1)} disabled={index === items.length - 1} aria-label={item.label + " move down"}>↓</button>
                  <button type="button" className="slot-manager-remove" onClick={() => onChange(items.filter((value) => value !== id))}>Remove</button>
                </div>
              </li>
            );
          })}
        </ol>
      ) : <p className="slot-manager-empty">এই স্লটে কোনো উপাদান নেই।</p>}
      <div className="slot-manager-add">
        <select aria-label={title + " add item"} value={addId} onChange={(event) => setAddId(event.target.value)}>
          <option value="">উপাদান নির্বাচন করুন</option>
          {available.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}
        </select>
        <button type="button" onClick={addItem} disabled={!addId}>Add</button>
      </div>
    </section>
  );
}

export default function SlotManagement() {
  useSyncExternalStore(subscribeSlotConfig, getSlotConfigSnapshot, () => JSON.stringify(DEFAULT_SLOT_CONFIG));
  const config = getSlotConfig();
  const [message, setMessage] = useState("");
  const [error, setError] = useState(false);

  const updateArea = (area, items) => {
    const next = { ...config, [area]: items };
    const result = saveSlotConfig(next);
    setError(!result.success);
    setMessage(result.success ? "Slot configuration saved in this browser." : result.error);
  };

  const reset = () => {
    const result = resetSlotConfig();
    setError(!result.success);
    setMessage(result.success ? "Default slot configuration restored." : result.error);
  };

  return (
    <main className="slot-manager">
      <header className="slot-manager-header">
        <h1>Slot Management</h1>
        <p>Header এবং Footer-এর Slot-এর উপাদান নিয়ন্ত্রণ করুন।</p>
      </header>
      <SlotSection area="header" title="Header Slot" items={config.header} onChange={(items) => updateArea("header", items)} />
      <SlotSection area="footer" title="Footer Slot" items={config.footer} onChange={(items) => updateArea("footer", items)} />
      <div className="slot-manager-footer">
        <button type="button" className="slot-manager-reset" onClick={reset}>Restore Defaults</button>
        {message && <p className={error ? "slot-manager-message is-error" : "slot-manager-message"} role="status">{message}</p>}
      </div>
      <p className="slot-manager-note">পরিবর্তনগুলো এই ব্রাউজারের Local Storage-এ সংরক্ষিত হবে। অন্য ডিভাইস বা ব্রাউজারে স্বয়ংক্রিয়ভাবে同步 হবে না।</p>
    </main>
  );
}
