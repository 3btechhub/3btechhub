import { useEffect, useMemo, useState } from "react";
import { supabase } from "../auth/Database.js";
import { navigate, useRoute } from "../lib/Route.js";
import { CONTENT_CONFIGURATIONS, HOME_CONTENT_VIEWS } from "../data/Content-Configurations.js";

function localRecords(collection) {
  try { return JSON.parse(localStorage.getItem(`3btechhub:manager:${collection}`) || "[]"); }
  catch { return []; }
}

function matchesPreference(item, region, language) {
  return item?.visibility === "Public" &&
    (!item.region || item.region === "Global" || region === "Global" || item.region === region) &&
    (!item.language || item.language === language);
}

export default function HomeContentView({ viewKey }) {
  const route = useRoute();
  const config = HOME_CONTENT_VIEWS[viewKey];
  const params = useMemo(() => new URLSearchParams(route.split("?")[1] || ""), [route]);
  const selectedId = params.get("id");
  const selectedCollection = params.get("collection") || config.collection || "";
  const [records, setRecords] = useState([]);
  const [selected, setSelected] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [loading, setLoading] = useState(true);
  const region = localStorage.getItem("3btechhub:active-region") || "Global";
  const language = localStorage.getItem("3btechhub:active-language") || "English";
  const collections = config.collections || [config.collection];

  useEffect(() => {
    let active = true;
    setLoading(true);
    const load = async () => {
      if (viewKey === "gallery") {
        const sourceCollections = ["services", "products", "technicians", "workshops"];
        const sourceGroups = await Promise.all(sourceCollections.map(async collection => {
          const { data, error } = await supabase.from("app_records")
            .select("record_id,data").eq("collection", collection).eq("visibility", "Public");
          const rows = !error && data
            ? data.map(row => ({ ...row.data, id: row.record_id }))
            : localRecords(collection);
          return rows.filter(item => matchesPreference(item, region, language));
        }));
        const referenced = Object.fromEntries(collections.map(collection => [collection, new Set()]));
        sourceGroups.flat().forEach(record => {
          collections.forEach(collection => {
            (Array.isArray(record[collection]) ? record[collection] : []).forEach(id => referenced[collection].add(id));
          });
        });
        return Promise.all(collections.map(async collection => {
          const ids = [...referenced[collection]];
          if (!ids.length) return [];
          const { data, error } = await supabase.from("app_records")
            .select("record_id,data").eq("collection", collection).in("record_id", ids);
          const rows = !error && data
            ? data.map(row => ({ ...row.data, id: row.record_id, collection }))
            : localRecords(collection).filter(item => ids.includes(item.id)).map(item => ({ ...item, collection }));
          return rows;
        })).then(groups => groups.flat());
      }
      const groups = await Promise.all(collections.map(async collection => {
        const { data, error } = await supabase.from("app_records")
          .select("record_id,data").eq("collection", collection).eq("visibility", "Public");
        const rows = !error && data
          ? data.map(row => ({ ...row.data, id: row.record_id, collection }))
          : localRecords(collection).map(row => ({ ...row, collection }));
        return rows.filter(item => matchesPreference(item, region, language));
      }));
      return groups.flat();
    };
    load().then(items => {
      if (!active) return;
      setRecords(items);
      setLoading(false);
    }).catch(() => {
      if (active) { setRecords([]); setLoading(false); }
    });
    return () => { active = false; };
  }, [viewKey, region, language]);

  useEffect(() => {
    if (!selectedId) {
      setSelected(null);
      setDetailLoading(false);
      return;
    }
    let active = true;
    const collection = selectedCollection || config.collection;
    setSelected(null);
    setDetailLoading(true);
    const local = localRecords(collection).find(item => String(item.id) === selectedId);
    if (local) setSelected({ ...local, collection });
    supabase.from("app_records").select("record_id,data").eq("collection", collection)
      .eq("record_id", selectedId).maybeSingle().then(({ data, error }) => {
        if (!active) return;
        const item = !error && data
          ? { ...data.data, id: data.record_id, collection }
          : local ? { ...local, collection } : null;
        setSelected(item && matchesPreference(item, region, language) ? item : null);
        setDetailLoading(false);
      }).catch(() => {
        if (!active) return;
        setSelected(local && matchesPreference(local, region, language) ? { ...local, collection } : null);
        setDetailLoading(false);
      });
    return () => { active = false; };
  }, [selectedId, selectedCollection, viewKey, region, language]);

  const isDetail = Boolean(selectedId);
  const listConfig = CONTENT_CONFIGURATIONS.list;
  const detailConfig = CONTENT_CONFIGURATIONS.detail;

  function openDetail(item) {
    const collection = item.collection || config.collection;
    navigate(`/home/${viewKey}?id=${encodeURIComponent(item.id)}&collection=${encodeURIComponent(collection)}`);
  }

  function showList() { navigate(`/home/${viewKey}`, { replace: true }); }

  if (loading && !isDetail) return <main style={{ padding: 24 }}><p role="status">Loading {config.name.toLowerCase()}...</p></main>;

  if (isDetail) {
    const visible = selected && matchesPreference(selected, region, language);
    return <main style={{ padding: 24 }}>
      <button type="button" onClick={showList}>Back to {config.name} List</button>
      <h1>{visible?.name || `${config.name} Details`}</h1>
      {detailLoading ? <p role="status">Loading details...</p> : visible ? <>
        {visible.description && <p>{visible.description}</p>}
        <dl>{config.detailFields.filter(field => !["name", "description"].includes(field) && visible[field] != null && visible[field] !== "")
          .map(field => <div key={field} style={{ marginBottom: 12 }}>
            <dt><strong>{field.replace(/([A-Z])/g, " $1").replace(/^./, value => value.toUpperCase())}</strong></dt>
            <dd>{Array.isArray(visible[field]) ? visible[field].join(", ") : String(visible[field])}</dd>
          </div>)}</dl>
        {visible.file && (visible.collection === "videos"
          ? <video src={visible.file} controls style={{ maxWidth: "100%" }} />
          : visible.collection === "files"
            ? <p><a href={visible.file} target="_blank" rel="noreferrer">{visible.fileName || visible.name || "Open file"}</a></p>
            : <img src={visible.file} alt={visible.alt || visible.name || ""} style={{ maxWidth: "100%", maxHeight: 520, objectFit: "contain" }} />)}
      </> : <p>This item is unavailable.</p>}
    </main>;
  }

  return <main style={{ padding: 24 }}>
    <h1>{config.name}</h1>
    <p>{listConfig.purpose}</p>
    {records.length ? <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 14 }}>
      {records.map(item => <button key={`${item.collection}:${item.id}`} type="button" onClick={() => openDetail(item)}
        style={{ textAlign: "left", padding: 16, border: "1px solid var(--border-color, #cbd5e1)", borderRadius: 8, background: "var(--surface-color, white)", color: "var(--text-color, inherit)" }}>
        {item.file && ["images", "icons"].includes(item.collection) && <img src={item.file} alt={item.alt || item.name || ""} style={{ width: "100%", height: 150, objectFit: "cover" }} />}
        {item.file && item.collection === "videos" && <video src={item.file} muted style={{ width: "100%", height: 150, objectFit: "cover" }} />}
        {item.collection === "files" && <span>File: {item.fileName || item.name}</span>}
        <strong>{item.name || item.title || "Untitled"}</strong>
        {item.description && <p>{item.description}</p>}
      </button>)}
    </div> : <p>No public {config.name.toLowerCase()} items are available.</p>}
    <span hidden>{detailConfig.name}</span>
  </main>;
}
