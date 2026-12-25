import { useEffect, useState, useSyncExternalStore } from "react";
import { PAGES, VIEW_RECORDS } from "../data/Pages.js";
import {
  DEFAULT_SLOT_CONFIG, getSlotConfig, getSlotConfigSnapshot, getSlotMedia,
  resetSlotConfig, saveSlotConfig, saveSlotMedia, subscribeSlotConfig,
} from "../lib/Slot-Config.js";
import { supabase } from "../auth/Database.js";
import { useAuth } from "../auth/Auth.jsx";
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
      ))}</ol> : <p className="slot-manager-empty">No items in this slot.</p>}
    </section>
  );
}

export default function SlotManagement() {
  useSyncExternalStore(subscribeSlotConfig, getSlotConfigSnapshot, () => JSON.stringify(DEFAULT_SLOT_CONFIG));
  const { user } = useAuth();
  useEffect(() => {
    if (!user) return;
    let active = true;
    supabase.from("app_records").select("record_id,data").eq("collection", "slot-media").then(({ data, error }) => {
      if (active && !error && data) {
        localStorage.setItem("3btechhub:slot-media", JSON.stringify(data.map((row) => ({ ...row.data, id: row.record_id }))));
        window.dispatchEvent(new Event("3btechhub:slot-config-change"));
      }
    });
    return () => { active = false; };
  }, [user?.id]);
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
    setMessage(result.success ? "Slot settings saved; shared sync is queued." : result.error);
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

  const handleUpload = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) { setError(true); setMessage("Select an image file only."); return; }
    if (file.size > 4000000) { setError(true); setMessage("The file must be 4 MB or smaller."); return; }
    setError(false); setMessage("Uploading media...");
    const dataUrl = await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
    const { data, error } = await supabase.functions.invoke("admin-operations", {
      body: { action: "upload-media", collection: "slot-media", fileName: file.name, dataUrl },
    });
    if (error || data?.error) { setError(true); setMessage(data?.error || error.message); setFileInputKey((key) => key + 1); return; }
    const entry = { id: `media-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, name: file.name, mimeType: file.type, url: data.url, path: data.path };
    const result = saveSlotMedia([...getSlotMedia(), entry]);
    setError(!result.success);
    setMessage(result.success ? "File uploaded to shared media storage." : result.error);
    if (result.success) setDraft((current) => ({ ...current, mediaId: entry.id }));
    setFileInputKey((key) => key + 1);
  };

  const saveItem = (event) => {
    event.preventDefault();
    if (!draft.label.trim()) { setError(true); setMessage("Enter an item name."); return; }
    if (draft.type === "text" && !draft.value.trim()) { setError(true); setMessage("Enter display text."); return; }
    if ((draft.type === "icon" || draft.type === "image") && !draft.mediaId && !editingId) { setError(true); setMessage("Select or upload a file from the media library."); return; }
    const action = draft.actionType === "navigate" ? { type: "navigate", path: draft.path }
      : draft.actionType === "external-link" ? { type: "external-link", url: draft.url }
      : draft.actionType === "open-panel" ? { type: "open-panel", panel: draft.panel }
      : draft.actionType === "trigger" ? { type: "trigger", eventName: draft.eventName, payload: draft.payload }
      : { type: "none" };
    if (action.type === "external-link" && !/^https?:\/\//i.test(action.url || "")) { setError(true); setMessage("Enter a valid HTTP or HTTPS URL."); return; }
    if (action.type === "trigger" && !action.eventName.trim()) { setError(true); setMessage("Enter a trigger event name."); return; }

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
        <p>Create Header and Footer items, select content, and configure tap actions.</p>
      </header>
      <form className="slot-manager-editor" onSubmit={saveItem}>
        <h2>{editingId ? "Edit Slot Item" : "Create Slot Item"}</h2>
        <label>Item Name<input value={draft.label} onChange={(e) => setDraft({ ...draft, label: e.target.value })} placeholder="Example: Help" /></label>
        <label>Target Slot<select value={draft.area} onChange={(e) => setDraft({ ...draft, area: e.target.value })}><option value="header">Header Slot</option><option value="footer">Footer Slot</option></select></label>
        <label>Display Type<select value={draft.type} onChange={(e) => setDraft({ ...draft, type: e.target.value, mediaId: "", value: "" })}><option value="text">Text</option><option value="icon">Icon</option><option value="image">Image</option></select></label>
        {draft.type === "text" ? (
          <label>Display Text<textarea rows="2" value={draft.value} onChange={(e) => setDraft({ ...draft, value: e.target.value })} placeholder="Enter text here" /></label>
        ) : <>
          <label>Select from Media Library<select value={draft.mediaId} onChange={(e) => setDraft({ ...draft, mediaId: e.target.value })}><option value="">Select Media</option>{media.map((entry) => <option key={entry.id} value={entry.id}>{entry.name}</option>)}</select></label>
          <label>Or upload a new {draft.type === "icon" ? "Icon" : "Image"} Upload<input key={fileInputKey} type="file" accept="image/*" onChange={handleUpload} /></label>
          {draft.mediaId && media.find((entry) => entry.id === draft.mediaId) && <img className="slot-manager-preview" src={media.find((entry) => entry.id === draft.mediaId).dataUrl || media.find((entry) => entry.id === draft.mediaId).url} alt="Selected media preview" />}
        </>}
        <fieldset>
          <legend>On Tap</legend>
          <label>Action<select value={draft.actionType} onChange={(e) => setDraft({ ...draft, actionType: e.target.value })}>
            <option value="none">No Action</option><option value="navigate">Navigate to Page / View</option><option value="external-link">Open External Link</option><option value="open-panel">Open UI Panel</option><option value="trigger">Trigger Event</option>
          </select></label>
          {draft.actionType === "navigate" && <label>Destination Page or View<select value={draft.path} onChange={(e) => setDraft({ ...draft, path: e.target.value })}>{DESTINATIONS.map((entry) => <option key={entry.path} value={entry.path}>{entry.label} — {entry.path}</option>)}</select></label>}
          {draft.actionType === "external-link" && <label>Link URL<input type="url" value={draft.url} onChange={(e) => setDraft({ ...draft, url: e.target.value })} placeholder="https://example.com" /></label>}
          {draft.actionType === "open-panel" && <label>Panel<select value={draft.panel} onChange={(e) => setDraft({ ...draft, panel: e.target.value })}><option value="navigation">Navigation Menu</option><option value="notification">Notification Panel</option></select></label>}
          {draft.actionType === "trigger" && <><label>Event Name<input value={draft.eventName} onChange={(e) => setDraft({ ...draft, eventName: e.target.value })} placeholder="Example: open-help" /></label><label>Payload (optional)<input value={draft.payload} onChange={(e) => setDraft({ ...draft, payload: e.target.value })} /></label></>}
        </fieldset>
        <div className="slot-manager-form-actions"><button type="submit">{editingId ? "Save Changes" : "Create & Add to Slot"}</button>{editingId && <button type="button" className="slot-manager-secondary" onClick={cancelEdit}>Cancel</button>}</div>
      </form>
      <SlotSection area="header" title="Header Slot" items={config.header} onChange={(items) => updateArea("header", items)} onEdit={editItem} />
      <SlotSection area="footer" title="Footer Slot" items={config.footer} onChange={(items) => updateArea("footer", items)} onEdit={editItem} />
      <div className="slot-manager-footer"><button type="button" className="slot-manager-reset" onClick={reset}>Restore Defaults</button><p className={error ? "slot-manager-message is-error" : "slot-manager-message"} role="status">{message}</p></div>
      <p className="slot-manager-note">Slot settings sync to the shared database. Uploaded media is stored in Supabase Storage. Upload limit: 4 MB per file.</p>
    </main>
  );
}
