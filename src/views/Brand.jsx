import { useEffect, useState } from "react";
import { supabase } from "../auth/Database.js";
import "./Brand.css";

const ITEMS = [
  { id: "brand-logo", type: "Logo", title: "Brand Logo", field: "file", file: true },
  { id: "brand-title", type: "Brand Title", title: "Brand Title", field: "value", file: false },
  { id: "brand-favicon", type: "Favicon", title: "Brand Favicon", field: "file", file: true },
];

function BrandCard({ item, initial, onChanged, images }) {
  const [value, setValue] = useState(initial?.[item.field] || "");
  const [filePath, setFilePath] = useState(initial?.filePath || "");
  const [fileName, setFileName] = useState(initial?.fileName || "");
  const [mediaId, setMediaId] = useState(initial?.mediaId || "");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  useEffect(() => { setValue(initial?.[item.field] || ""); setFilePath(initial?.filePath || ""); setFileName(initial?.fileName || ""); setMediaId(initial?.mediaId || ""); }, [initial, item.field]);
  async function upload(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (file.size > 4000000) { setMessage("Choose an image smaller than 4 MB."); return; }
    setBusy(true); setMessage("");
    const dataUrl = await new Promise((resolve, reject) => { const reader = new FileReader(); reader.onload = () => resolve(reader.result); reader.onerror = reject; reader.readAsDataURL(file); });
    const { data, error } = await supabase.functions.invoke("admin-operations", { body: { action: "upload-media", collection: "brand-settings", fileName: file.name, dataUrl } });
    setBusy(false);
    if (error || data?.error) { setMessage(data?.error || error.message || "Upload failed."); return; }
    setValue(data.url); setFilePath(data.path); setFileName(file.name); setMediaId(""); setMessage("Image uploaded. Save to apply this change.");
  }
  async function save() {
    if (!value.trim()) { setMessage(item.file ? "Upload an image first." : "Enter a brand title."); return; }
    setBusy(true); setMessage("");
    const record = { type: item.type, [item.field]: value, filePath, fileName, mediaId, updatedAt: new Date().toISOString() };
    const { error } = await supabase.from("app_records").upsert({ collection: "brand-settings", record_id: item.id, data: record }, { onConflict: "collection,record_id" });
    setBusy(false);
    if (error) { setMessage(error.message || "Unable to save this item."); return; }
    localStorage.setItem("3btechhub:manager:brand-settings", JSON.stringify(onChanged(item.id, record)));
    window.dispatchEvent(new Event("3btechhub:management-change"));
    setMessage("Saved.");
  }
  async function remove() {
    setBusy(true); setMessage("");
    const { error } = await supabase.from("app_records").delete().eq("collection", "brand-settings").eq("record_id", item.id);
    if (error) { setBusy(false); setMessage(error.message || "Unable to delete this item."); return; }
    if (filePath) {
      const { error: mediaError } = await supabase.functions.invoke("admin-operations", { body: { action: "delete-media", path: filePath } });
      if (mediaError) { setBusy(false); setMessage("Record deleted, but its stored image could not be removed."); onChanged(item.id, null); return; }
    }
    setValue(""); setFilePath(""); setFileName(""); setMediaId(""); setBusy(false);
    localStorage.setItem("3btechhub:manager:brand-settings", JSON.stringify(onChanged(item.id, null)));
    window.dispatchEvent(new Event("3btechhub:management-change"));
    setMessage("Deleted.");
  }
  function cancel() { setValue(initial?.[item.field] || ""); setFilePath(initial?.filePath || ""); setFileName(initial?.fileName || ""); setMediaId(initial?.mediaId || ""); setMessage(""); }
  return <section className="brand-card">
    <h2>{item.title}</h2>
    {item.file ? <>
      <label className="brand-field">Select existing image
        <select value={mediaId} onChange={(event) => { const id = event.target.value; const selected = images.find((asset) => asset.id === id); setMediaId(id); setValue(selected?.file || ""); setFilePath(""); setFileName(selected?.fileName || selected?.name || ""); }} disabled={busy}>
          <option value="">Choose an uploaded image</option>{images.map((asset) => <option key={asset.id} value={asset.id}>{asset.name || asset.fileName || asset.id}</option>)}
        </select>
      </label>
      <label className="brand-field">Or upload a new image<input type="file" accept="image/*" onChange={upload} disabled={busy} /></label>
      {value && <img className="brand-preview" src={value} alt={item.title + " preview"} />}
      {fileName && <p className="brand-filename">{fileName}</p>}
    </> : <label className="brand-field">Title<input type="text" value={value} onChange={(event) => setValue(event.target.value)} maxLength={100} /></label>}
    <div className="brand-actions">
      <button type="button" onClick={save} disabled={busy}>{busy ? "Please wait..." : "Save"}</button>
      <button type="button" className="brand-secondary" onClick={cancel} disabled={busy}>Cancel</button>
      <button type="button" className="brand-danger" onClick={remove} disabled={busy}>Delete</button>
    </div>
    {message && <p className="brand-message" role="status">{message}</p>}
  </section>;
}

export default function Brand() {
  const [records, setRecords] = useState([]);
  const [images, setImages] = useState([]);
  useEffect(() => {
    let active = true;
    Promise.all([
      supabase.from("app_records").select("record_id,data").eq("collection", "brand-settings"),
      supabase.from("app_records").select("record_id,data").eq("collection", "images"),
    ]).then(([brandResult, imageResult]) => {
      if (!active) return;
      if (!brandResult.error && brandResult.data) {
        const next = brandResult.data.map((row) => ({ ...row.data, id: row.record_id }));
        setRecords(next); localStorage.setItem("3btechhub:manager:brand-settings", JSON.stringify(next));
      } else {
        try { setRecords(JSON.parse(localStorage.getItem("3btechhub:manager:brand-settings") || "[]")); } catch { setRecords([]); }
      }
      if (!imageResult.error && imageResult.data) {
        const nextImages = imageResult.data.map((row) => ({ ...row.data, id: row.record_id }));
        setImages(nextImages); localStorage.setItem("3btechhub:manager:images", JSON.stringify(nextImages));
      }
    });
    return () => { active = false; };
  }, []);
  const changeRecord = (id, record) => {
    const next = records.filter((entry) => entry.id !== id);
    if (record) next.push({ ...record, id });
    setRecords(next);
    return next;
  };
  return <main className="brand-management">
    <header><h1>Brand</h1><p>Manage each brand element independently.</p></header>
    <div className="brand-grid">{ITEMS.map((item) => <BrandCard key={item.id} item={item} initial={records.find((record) => record.id === item.id) || records.find((record) => record.type === item.type)} onChanged={changeRecord} images={images} />)}</div>
  </main>;
}
