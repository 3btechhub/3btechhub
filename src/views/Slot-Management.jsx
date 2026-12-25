import { useState, useSyncExternalStore } from "react";
import { PAGES, VIEW_RECORDS } from "../data/Pages.js";
import {
  DEFAULT_SLOT_CONFIG, getSlotConfig, getSlotConfigSnapshot, getSlotMedia,
  resetSlotConfig, saveSlotConfig, saveSlotMedia, subscribeSlotConfig,
} from "../lib/Slot-Config.js";
import "./Slot-Management.css";

const DESTINATIONS = [
  ...PAGES.map((page) => ({ label: page.name, path: page.url.replace(/^#/, "") })),
  ...VIEW_RECORDS.map((view) => ({ label: view.name, path: view.path })),
];
const blankDraft = () => ({
  label: "", area: "header", type: "text", value: "", mediaId: "",
  actionType: "none", path: "/home", url: "", panel: "navigation", eventName: "", payload: "",
});

function SlotSection({ area, title, items, onChange, onEdit }) {
  const move = (index, delta) => {
    const next = [...items], target = index + delta;
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target], next[index]];
    onChange(next);
  };
  return (
    <section className="slot-manager-section">
      <h2>{title}</h2>
      {items.length ? <ol className="slot-manager-list">{items.map((item, index) => (
        <li className="slot-manager-item" key={item.id}>
          <div className="slot-manager-item-info"><strong>{item.label}</strong><span>{item.type.toUpperCase()} · {item.action?.type || "none"}</span></div>
          <div className="slot-manager-item-actions">
            <button type="button" onClick={() => move(index, -1)} disabled={index === 0}>↑</button>
            <button type="button" onClick={() => move(index, 1)} disabled={index === items.length - 1}>↓</button>
            <button type="button" onClick={() => onEdit(item, area)}>Edit</button>
            <button type="button" className="slot-manager-remove" onClick={() => onChange(items.filter((entry) => entry.id !== item.id))}>Remove</button>
          </div>
        </li>
      ))}</ol> : <p className="slot-manager-empty">এই স্লটে কোনো আইটেম নেই।</p>}
    </section>
  );
}

export default function SlotManagement() {
  useSyncExternalStore(subscribeSlotConfig, getSlotConfigSnapshot, () => JSON.stringify(DEFAULT_SLOT_CONFIG));
  const config = getSlotConfig();
  const media = getSlotMedia();
  const [draft, setDraft] = useState(blankDraft);
  const [editingId, setEditingId] = useState("");
  const [editingArea, setEditingArea] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState(false);
  const [fileInputKey, setFileInputKey] = useState(0);

  const commit = (next) => {
    const result = saveSlotConfig(next);
    setError(!result.success);
    setMessage(result.success ? "Slot settings saved in this browser." : result.error);
    return result.success;
  };
  const updateArea = (area, items) => commit({ ...config, [area]: items });

  const editItem = (item, area) => {
    setEditingId(item.id);
    setEditingArea(area);
    setDraft({
      ...blankDraft(), ...item, area,
      actionType: item.action?.type || "none",
      path: item.action?.path || "/home", url: item.action?.url || "",
      panel: item.action?.panel || "navigation",
      eventName: item.action?.eventName || "", payload: item.action?.payload || "",
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleUpload = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) { setError(true); setMessage("শুধু image ফাইল নির্বাচন করুন।"); return; }
    if (file.size > 1500000) { setError(true); setMessage("ফাইলটি 1.5 MB-এর মধ্যে হতে হবে।"); return; }
    const reader = new FileReader();
    reader.onload = () => {
      const entry = { id: `media-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, name: file.name, mimeType: file.type, dataUrl: reader.result };
      const result = saveSlotMedia([...getSlotMedia(), entry]);
      setError(!result.success);
      setMessage(result.success ? "মিডিয়া লাইব্রেরিতে ফাইল যোগ হয়েছে।" : result.error);
      if (result.success) setDraft((current) => ({ ...current, mediaId: entry.id }));
    };
    reader.onerror = () => { setError(true); setMessage("ফাইলটি পড়া যায়নি।"); };
    reader.readAsDataURL(file);
    setFileInputKey((key) => key + 1);
  };

  const saveItem = (event) => {
    event.preventDefault();
    if (!draft.label.trim()) { setError(true); setMessage("আইটেমের নাম লিখুন।"); return; }
    if (draft.type === "text" && !draft.value.trim()) { setError(true); setMessage("দেখানোর টেক্সট লিখুন।"); return; }
    if ((draft.type === "icon" || draft.type === "image") && !draft.mediaId && !editingId) { setError(true); setMessage("মিডিয়া লাইব্রেরি থেকে ফাইল নির্বাচন বা আপলোড করুন।"); return; }
    const action = draft.actionType === "navigate" ? { type: "navigate", path: draft.path }
      : draft.actionType === "external-link" ? { type: "external-link", url: draft.url }
      : draft.actionType === "open-panel" ? { type: "open-panel", panel: draft.panel }
      : draft.actionType === "trigger" ? { type: "trigger", eventName: draft.eventName, payload: draft.payload }
      : { type: "none" };
    if (action.type === "external-link" && !/^https?:\/\//i.test(action.url || "")) { setError(true); setMessage("সঠিক http বা https লিংক দিন।"); return; }
    if (action.type === "trigger" && !action.eventName.trim()) { setError(true); setMessage("Trigger event-এর নাম লিখুন।"); return; }

    const item = {
      id: editingId || `custom-${Date.now()}`, label: draft.label.trim(), type: draft.type,
      value: draft.type === "text" ? draft.value : "", mediaId: draft.mediaId || "",
      builtin: editingId ? (config[editingArea].find((entry) => entry.id === editingId)?.builtin || "") : "",
      action,
    };
    const next = { header: [...config.header], footer: [...config.footer] };
    if (editingId && editingArea !== draft.area) next[editingArea] = next[editingArea].filter((entry) => entry.id !== editingId);
    const targetIndex = next[draft.area].findIndex((entry) => entry.id === item.id);
    if (targetIndex >= 0) next[draft.area][targetIndex] = item;
    else next[draft.area].push(item);
    if (!commit(next)) return;
    setDraft(blankDraft()); setEditingId(""); setEditingArea("");
  };

  const cancelEdit = () => { setDraft(blankDraft()); setEditingId(""); setEditingArea(""); };
  const reset = () => {
    const result = resetSlotConfig();
    setError(!result.success);
    setMessage(result.success ? "Default slot configuration restored." : result.error);
  };

  return (
    <main className="slot-manager">
      <header className="slot-manager-header">
        <h1>Slot Management</h1>
        <p>Header ও Footer-এর জন্য নতুন আইটেম তৈরি, কনটেন্ট নির্বাচন এবং ট্যাপ অ্যাকশন নির্ধারণ করুন।</p>
      </header>
      <form className="slot-manager-editor" onSubmit={saveItem}>
        <h2>{editingId ? "আইটেম সম্পাদনা" : "নতুন Slot Item তৈরি"}</h2>
        <label>আইটেমের নাম<input value={draft.label} onChange={(e) => setDraft({ ...draft, label: e.target.value })} placeholder="যেমন: Help" /></label>
        <label>কোন স্লটে যুক্ত হবে<select value={draft.area} onChange={(e) => setDraft({ ...draft, area: e.target.value })}><option value="header">Header Slot</option><option value="footer">Footer Slot</option></select></label>
        <label>কী দেখাবে?<select value={draft.type} onChange={(e) => setDraft({ ...draft, type: e.target.value, mediaId: "", value: "" })}><option value="text">Text</option><option value="icon">Icon</option><option value="image">Image</option></select></label>
        {draft.type === "text" ? (
          <label>দেখানোর টেক্সট<textarea rows="2" value={draft.value} onChange={(e) => setDraft({ ...draft, value: e.target.value })} placeholder="এখানে টেক্সট লিখুন" /></label>
        ) : <>
          <label>মিডিয়া লাইব্রেরি থেকে নির্বাচন<select value={draft.mediaId} onChange={(e) => setDraft({ ...draft, mediaId: e.target.value })}><option value="">মিডিয়া নির্বাচন করুন</option>{media.map((entry) => <option key={entry.id} value={entry.id}>{entry.name}</option>)}</select></label>
          <label>অথবা নতুন {draft.type === "icon" ? "আইকন" : "ইমেজ"} আপলোড<input key={fileInputKey} type="file" accept="image/*" onChange={handleUpload} /></label>
          {draft.mediaId && media.find((entry) => entry.id === draft.mediaId) && <img className="slot-manager-preview" src={media.find((entry) => entry.id === draft.mediaId).dataUrl} alt="Selected media preview" />}
        </>}
        <fieldset>
          <legend>ট্যাপ করলে কী হবে?</legend>
          <label>Action<select value={draft.actionType} onChange={(e) => setDraft({ ...draft, actionType: e.target.value })}>
            <option value="none">No Action</option><option value="navigate">Navigate to Page / View</option><option value="external-link">Open External Link</option><option value="open-panel">Open UI Panel</option><option value="trigger">Trigger Event</option>
          </select></label>
          {draft.actionType === "navigate" && <label>কোন পেজ বা ভিউ?<select value={draft.path} onChange={(e) => setDraft({ ...draft, path: e.target.value })}>{DESTINATIONS.map((entry) => <option key={entry.path} value={entry.path}>{entry.label} — {entry.path}</option>)}</select></label>}
          {draft.actionType === "external-link" && <label>লিংক URL<input type="url" value={draft.url} onChange={(e) => setDraft({ ...draft, url: e.target.value })} placeholder="https://example.com" /></label>}
          {draft.actionType === "open-panel" && <label>কোন Panel?<select value={draft.panel} onChange={(e) => setDraft({ ...draft, panel: e.target.value })}><option value="navigation">Navigation Menu</option><option value="notification">Notification Panel</option></select></label>}
          {draft.actionType === "trigger" && <><label>Event Name<input value={draft.eventName} onChange={(e) => setDraft({ ...draft, eventName: e.target.value })} placeholder="যেমন: open-help" /></label><label>Payload (ঐচ্ছিক)<input value={draft.payload} onChange={(e) => setDraft({ ...draft, payload: e.target.value })} /></label></>}
        </fieldset>
        <div className="slot-manager-form-actions"><button type="submit">{editingId ? "Save Changes" : "Create & Add to Slot"}</button>{editingId && <button type="button" className="slot-manager-secondary" onClick={cancelEdit}>Cancel</button>}</div>
      </form>
      <SlotSection area="header" title="Header Slot" items={config.header} onChange={(items) => updateArea("header", items)} onEdit={editItem} />
      <SlotSection area="footer" title="Footer Slot" items={config.footer} onChange={(items) => updateArea("footer", items)} onEdit={editItem} />
      <div className="slot-manager-footer"><button type="button" className="slot-manager-reset" onClick={reset}>Restore Defaults</button><p className={error ? "slot-manager-message is-error" : "slot-manager-message"} role="status">{message}</p></div>
      <p className="slot-manager-note">সেটিংস ও আপলোড করা মিডিয়া এই ব্রাউজারের Local Storage-এ থাকে; অন্য ডিভাইসে সিঙ্ক হয় না। আপলোড সীমা প্রতি ফাইলে 1.5 MB।</p>
    </main>
  );
}
