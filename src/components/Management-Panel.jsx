import { useEffect, useMemo, useState } from "react";
import { supabase } from "../auth/Database.js";
import { useAuth } from "../auth/Auth.jsx";
import "./Management-Panel.css";

const PREFIX = "3btechhub:manager:";
const makeId = () => globalThis.crypto?.randomUUID?.() || `record-${Date.now()}-${Math.random().toString(36).slice(2)}`;

function readRecords(storageKey, initialRecords = []) {
  try {
    const saved = localStorage.getItem(PREFIX + storageKey);
    return saved ? JSON.parse(saved) : initialRecords;
  } catch {
    return initialRecords;
  }
}

export default function ManagementPanel({
  title,
  description,
  storageKey,
  fields = [{ name: "name", label: "Name", required: true }],
  initialRecords = [],
  immutableNames = [],
  allowUpload = false,
}) {
  const { user } = useAuth();
  const [records, setRecords] = useState(() => readRecords(storageKey, initialRecords));
  const [draft, setDraft] = useState({});
  const [editingId, setEditingId] = useState("");
  const [message, setMessage] = useState("");
  const [query, setQuery] = useState("");
  const [, setReferenceRevision] = useState(0);
  const referenceKeys = [...new Set(fields.filter((field) => ["references", "dynamic-select"].includes(field.type) && field.sourceKey).map((field) => field.sourceKey))].join("|");

  useEffect(() => {
    let active = true;
    supabase.from("app_records").select("record_id,data").eq("collection", storageKey)
      .then(({ data, error }) => {
        if (!active) return;
        if (!error) {
          const merged = new Map(initialRecords.map((record) => [record.id, record]));
          (data || []).forEach((row) => merged.set(row.record_id, { ...row.data, id: row.record_id }));
          setRecords([...merged.values()]);
        } else setMessage("Cloud records are unavailable. Browser storage is being used.");
      });
    return () => { active = false; };
  }, [storageKey]);

  useEffect(() => {
    let active = true;
    const keys = referenceKeys ? referenceKeys.split("|") : [];
    Promise.all(keys.map(async (key) => {
      const { data, error } = await supabase.from("app_records").select("record_id,data").eq("collection", key);
      if (!active || error || !data) return;
      localStorage.setItem(PREFIX + key, JSON.stringify(data.map((row) => ({ ...row.data, id: row.record_id }))));
    })).then(() => { if (active) setReferenceRevision((value) => value + 1); });
    return () => { active = false; };
  }, [referenceKeys]);

  useEffect(() => {
    try { localStorage.setItem(PREFIX + storageKey, JSON.stringify(records)); window.dispatchEvent(new Event("3btechhub:management-change")); }
    catch { setMessage("Browser storage is full or unavailable."); }
  }, [records, storageKey]);

  const filtered = useMemo(() => records.filter((record) =>
    fields.some((field) => String(record[field.name] ?? "").toLowerCase().includes(query.toLowerCase()))
  ), [records, fields, query]);

  function resetForm() { setDraft({}); setEditingId(""); }

  async function save(event) {
    event.preventDefault();
    const missing = fields.find((field) => field.required && !String(draft[field.name] ?? "").trim());
    if (missing) { setMessage(`${missing.label} is required.`); return; }
    const record = { ...draft, id: editingId || makeId(), updatedAt: new Date().toISOString() };
    const previousRecord = editingId ? records.find((item) => item.id === editingId) : null;
    const savedRecord = editingId ? record : { ...record, createdAt: new Date().toISOString() };
    setRecords((current) => editingId
      ? current.map((item) => item.id === editingId ? savedRecord : item)
      : [savedRecord, ...current]);
    const { error } = await supabase.from("app_records").upsert({
      collection: storageKey, record_id: savedRecord.id, data: savedRecord,
    }, { onConflict: "collection,record_id" });
    if (!error && previousRecord?.filePath && previousRecord.filePath !== savedRecord.filePath) {
      const { error: cleanupError } = await supabase.functions.invoke("admin-operations", {
        body: { action: "delete-media", path: previousRecord.filePath },
      });
      if (cleanupError) setMessage("Changes saved, but the previous icon file could not be removed.");
    }
    if (!error) setMessage(editingId ? "Changes saved to the shared database." : "Item created in the shared database.");
    else setMessage("Saved in this browser. Cloud save is unavailable for this account.");
    if (!error && user?.id) {
      await supabase.from("activity_events").insert({ user_id: user.id, user_email: user.email, action: editingId ? "Update" : "Create", route: window.location.hash.replace(/^#/, "") || "/", });
    }
    resetForm();
  }

  function edit(record) {
    setDraft({ ...Object.fromEntries(fields.map((field) => [field.name, record[field.name] ?? ""])), filePath: record.filePath || "", fileName: record.fileName || "", iconName: record.iconName || record.fileName || "" });
    setEditingId(record.id);
    setMessage("");
  }

  async function remove(record) {
    if (immutableNames.includes(record.name)) { setMessage("This default item is permanent and cannot be deleted."); return; }
    if (!window.confirm(`Delete "${record.name || record.title || "this item"}"?`)) return;
    if (record.filePath) {
      const { error: mediaError } = await supabase.functions.invoke("admin-operations", { body: { action: "delete-media", path: record.filePath } });
      if (mediaError) { setMessage("Unable to remove the stored media file."); return; }
    }
    setRecords((current) => current.filter((item) => item.id !== record.id));
    const { error } = await supabase.from("app_records").delete().eq("collection", storageKey).eq("record_id", record.id);
    setMessage(error ? "Deleted from this browser. Cloud deletion is unavailable for this account." : "Item deleted from the shared database.");
    if (!error && user?.id) {
      await supabase.from("activity_events").insert({ user_id: user.id, user_email: user.email, action: "Delete", route: window.location.hash.replace(/^#/, "") || "/" });
    }
    if (editingId === record.id) resetForm();
  }

  async function clearFile(fieldName) {
    const previousPath = editingId ? records.find((item) => item.id === editingId)?.filePath : "";
    if (draft.filePath && draft.filePath !== previousPath) {
      const { error } = await supabase.functions.invoke("admin-operations", {
        body: { action: "delete-media", path: draft.filePath },
      });
      if (error) { setMessage("Unable to remove the uploaded file."); return; }
    }
    setDraft((current) => ({
      ...current,
      [fieldName]: "",
      [fieldName + "Name"]: "",
      filePath: "",
      fileName: "",
    }));
    setMessage("Custom icon removed. The default fallback will be used after saving.");
  }

  async function upload(event, fieldName) {
    const file = event.target.files?.[0];
    if (!file) return;
    const field = fields.find((item) => item.name === fieldName);
    if (field?.accept === "image/svg+xml" && (file.type !== "image/svg+xml" || !file.name.toLowerCase().endsWith(".svg"))) {
      setMessage("Only valid SVG files are accepted for product icons."); event.target.value = ""; return;
    }
    const maxSize = field?.maxSize || 4000000;
    if (file.size > maxSize) { setMessage(`Choose a file smaller than ${Math.round(maxSize / 1000000)} MB.`); event.target.value = ""; return; }
    const dataUrl = await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
    const { data, error } = await supabase.functions.invoke("admin-operations", {
      body: { action: "upload-media", collection: storageKey, fileName: file.name, dataUrl },
    });
    if (error || data?.error) { setMessage(data?.error || error.message); return; }
    setDraft((current) => ({ ...current, [fieldName]: data.url, filePath: data.path, fileName: file.name, [fieldName + "Name"]: file.name }));
    setMessage("Media uploaded to shared storage.");
  }

  return (
    <main className="management-panel">
      <header className="management-panel__header">
        <h1>{title}</h1>
        <p>{description}</p>
      </header>
      <form className="management-panel__form" onSubmit={save}>
        <h2>{editingId ? "Edit Item" : "Create Item"}</h2>
        <div className="management-panel__fields">
          {fields.map((field) => (
            <label className="management-panel__field" key={field.name}>
              {field.label}
              {field.type === "references" ? (
                <select multiple value={Array.isArray(draft[field.name]) ? draft[field.name] : []}
                  onChange={(event) => setDraft((current) => ({ ...current, [field.name]: Array.from(event.target.selectedOptions).map((option) => option.value) }))}>
                  {readRecords(field.sourceKey, []).map((record) => <option key={record.id} value={record.id}>{record.name || record.title || record.id}</option>)}
                </select>
              ) : field.type === "dynamic-select" ? (
                <select value={draft[field.name] ?? field.defaultValue ?? ""} required={field.required}
                  onChange={(event) => setDraft((current) => ({ ...current, [field.name]: event.target.value }))}>
                  <option value="">Select {field.label}</option>
                  {readRecords(field.sourceKey, []).map((record) => <option key={record.id} value={record.name}>{record.name}</option>)}
                </select>
              ) : field.type === "select" ? (
                <select value={draft[field.name] ?? field.defaultValue ?? ""} required={field.required}
                  onChange={(event) => setDraft((current) => ({ ...current, [field.name]: event.target.value }))}>
                  <option value="">Select {field.label}</option>
                  {(field.options || []).map((option) => <option key={option.value ?? option} value={option.value ?? option}>{option.label ?? option}</option>)}
                </select>
              ) : field.type === "textarea" ? (
                <textarea rows="3" value={draft[field.name] ?? ""} required={field.required}
                  onChange={(event) => setDraft((current) => ({ ...current, [field.name]: event.target.value }))} />
              ) : field.type === "file" ? (
                <><input type="file" accept={field.accept || "*/*"} onChange={(event) => upload(event, field.name)} />
                  {draft[field.name + "Name"] && <span>{draft[field.name + "Name"]}</span>}
                  {field.accept?.includes("image") && draft[field.name] && <img className="management-panel__preview" src={draft[field.name]} alt="Upload preview" />}
                  {field.accept?.includes("video") && draft[field.name] && <video className="management-panel__preview" src={draft[field.name]} controls />}
                  {draft[field.name] && <button type="button" className="management-panel__secondary" onClick={() => clearFile(field.name)}>Remove File</button>}
                </>
              ) : (
                <input type={field.type || "text"} value={draft[field.name] ?? ""} required={field.required}
                  placeholder={field.placeholder || ""} onChange={(event) => setDraft((current) => ({ ...current, [field.name]: event.target.value }))} />
              )}
            </label>
          ))}
        </div>
        <div className="management-panel__actions">
          <button type="submit">{editingId ? "Save Changes" : "Create"}</button>
          {editingId && <button type="button" className="management-panel__secondary" onClick={resetForm}>Cancel</button>}
        </div>
      </form>
      <section className="management-panel__records">
        <div className="management-panel__list-heading"><h2>Records ({filtered.length})</h2>
          <input aria-label="Search records" placeholder="Search records" value={query} onChange={(event) => setQuery(event.target.value)} />
        </div>
        {filtered.length ? <ul>{filtered.map((record) => (
          <li key={record.id}>
            <div className="management-panel__record">
              {record.icon && <img className="management-panel__record-icon" src={record.icon} alt="" loading="lazy" />}
              <strong>{record.name || record.title || record.key || "Untitled"}</strong>
              <span>{fields.filter((field) => !["name", "title"].includes(field.name) && field.type !== "file").map((field) => record[field.name]).filter(Boolean).join(" · ")}</span>
              {record.description && <p>{record.description}</p>}
            </div>
            <div className="management-panel__record-actions">
              <button type="button" onClick={() => edit(record)}>Edit</button>
              <button type="button" className="management-panel__danger" onClick={() => remove(record)}>Delete</button>
            </div>
          </li>
        ))}</ul> : <p className="management-panel__empty">No records found.</p>}
      </section>
      <p className="management-panel__message" role="status">{message}</p>
      <p className="management-panel__notice">Records sync to the shared database when your role has permission. Browser storage provides an offline fallback.</p>
    </main>
  );
}
