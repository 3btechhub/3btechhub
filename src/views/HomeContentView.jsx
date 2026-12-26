import { useEffect, useMemo, useState } from "react";
import { supabase } from "../auth/Database.js";
import { navigate, useRoute } from "../lib/Route.js";
import { CONTENT_CONFIGURATIONS, HOME_CONTENT_VIEWS } from "../data/Content-Configurations.js";
import serviceCategories from "../data/services.js";
import productCatalog from "../data/products.js";
import technicianDirectory from "../data/technicians.js";
import workshopDirectory from "../data/workshops.js";

const STATIC_RECORDS = {
  service: serviceCategories,
  product: productCatalog,
  technician: technicianDirectory,
  workshop: workshopDirectory,
};

const ICONS = {
  Buy: "🛒", Sell: "💰", Repair: "🔧", "Home Delivery": "🚚",
  Television: "📺", Phone: "📱", Satellite: "🛰️"
};

function ProductIcon({ item, fallback }) {
  const [failed, setFailed] = useState(false);
  return item.icon && !failed
    ? <img src={item.icon} alt="" loading="lazy" onError={() => setFailed(true)} />
    : fallback;
}

function localRecords(collection) {
  try { return JSON.parse(localStorage.getItem(`3btechhub:manager:${collection}`) || "[]"); }
  catch { return []; }
}

function staticRecords(viewKey, collection) {
  return (STATIC_RECORDS[viewKey] || []).map((item, index) => ({
    ...item,
    id: item.id || `static-${viewKey}-${index}`,
    collection,
    isStaticRecord: true,
  }));
}

function matchesPreference(item, region, language) {
  return (item?.isStaticRecord || item?.visibility === "Public") &&
    (!item.region || item.region === "Global" || region === "Global" || item.region === region) &&
    (!item.language || item.language === language);
}

function titleCase(value) {
  return value.replace(/([A-Z])/g, " $1").replace(/^./, letter => letter.toUpperCase());
}

function GalleryCard({ item, onOpen }) {
  return <button type="button" className="content-gallery-card" onClick={onOpen}>
    {item.file && ["images", "icons"].includes(item.collection)
      ? <img src={item.file} alt={item.alt || item.name || ""} loading="lazy" />
      : item.file && item.collection === "videos"
        ? <div className="content-video"><video src={item.file} muted preload="metadata" /><span>▶</span></div>
        : <div className="content-file">{item.collection === "files" ? "▤" : "▧"}</div>}
    <span className="content-gallery-caption">
      <strong>{item.name || item.title || "Untitled"}</strong>
      {item.collection === "files" && <small>{item.fileName || "File"}</small>}
    </span>
  </button>;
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
  const [search, setSearch] = useState("");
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
          return rows.filter(item => matchesPreference(item, region, language));
        })).then(groups => groups.flat());
      }
      const collection = config.collection;
      const { data, error } = await supabase.from("app_records")
        .select("record_id,data").eq("collection", collection).eq("visibility", "Public");
      const managed = !error && data
        ? data.map(row => ({ ...row.data, id: row.record_id, collection }))
        : localRecords(collection).map(row => ({ ...row, collection }));
      const publicManaged = managed.filter(item => matchesPreference(item, region, language));
      if (viewKey === "product") return !error ? publicManaged : [...staticRecords(viewKey, collection), ...publicManaged];
      return [...staticRecords(viewKey, collection), ...publicManaged];
    };
    load().then(items => {
      if (!active) return;
      setRecords(items);
      setLoading(false);
    }).catch(() => {
      if (active) {
        setRecords(viewKey === "gallery" ? [] : staticRecords(viewKey, config.collection));
        setLoading(false);
      }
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
    const staticItem = staticRecords(viewKey, collection).find(item => item.id === selectedId);
    if (staticItem && viewKey !== "product") {
      setSelected(staticItem);
      setDetailLoading(false);
      return () => { active = false; };
    }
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
  const filteredRecords = records.filter(item =>
    [item.name, item.title, item.description, item.category, item.location, item.technician, item.workshop, ...(item.skills || [])]
      .filter(Boolean).join(" ").toLowerCase().includes(search.toLowerCase())
  );

  function openDetail(item) {
    const collection = item.collection || config.collection;
    navigate(`/home/${viewKey}?id=${encodeURIComponent(item.id)}&collection=${encodeURIComponent(collection)}`);
  }

  function showList() { navigate(`/home/${viewKey}`, { replace: true }); }

  function renderListItem(item, index) {
    const open = () => openDetail(item);
    if (viewKey === "service") return <button className="content-service-tile" key={item.id || index} onClick={open}>
      <span className="content-service-icon">{ICONS[item.name] || "✦"}</span><strong>{item.name || item.title}</strong>
      {item.description && <small>{item.description}</small>}
    </button>;
    if (viewKey === "product") return <button className="content-product-card" key={item.id || index} onClick={open}>
      <span className="content-product-art"><ProductIcon key={item.id} item={item} fallback={ICONS[item.category] || "▧"} /></span>
      <span className="content-card-copy"><strong>{item.name || item.title}</strong><small>{item.category || item.sku || "Product"}</small></span>
    </button>;
    if (viewKey === "technician") return <button className="content-technician-card" key={item.id || index} onClick={open}>
      <span className="content-technician-avatar">👨‍🔧</span><span className="content-card-copy"><strong>{item.name || item.title}</strong>
      <small>{(item.skills || (item.specialty ? [item.specialty] : [])).join(" · ")}</small>
      <small>{item.workshop || ""}</small></span>
    </button>;
    if (viewKey === "workshop") return <article className="content-workshop-card" key={item.id || index}>
      <button className="content-workshop-main" onClick={open}><span className="content-workshop-banner">⌖ <small>3B TECH HUB</small></span>
      <span className="content-card-copy"><strong>{item.name || item.title}</strong><small>{item.technician ? `Technician: ${item.technician}` : ""}</small><small>{item.location || "Location not provided"}</small></span></button>
      {item.mapLink && <a className="content-map-link" href={item.mapLink} target="_blank" rel="noreferrer">View Location →</a>}
    </article>;
    return <GalleryCard item={item} onOpen={open} key={item.id || index} />;
  }

  return <main className="home-content-page">
    <style>{`
      .home-content-page{--content-ink:var(--text-color,#172033);--content-muted:var(--muted-color,#64748b);--content-line:var(--border-color,#e2e8f0);padding:clamp(16px,3vw,28px);color:var(--content-ink);min-width:0}
      .home-content-page *{box-sizing:border-box}
      .home-content-page h1{font-size:clamp(24px,4vw,31px);margin:0 0 8px;letter-spacing:-.03em}
      .content-intro{color:var(--content-muted);font-size:14px;margin:0 0 20px}
      .content-search{width:100%;max-width:520px;padding:12px 14px;border:1px solid var(--content-line);border-radius:12px;background:var(--card-background,#fff);color:inherit;font:inherit;margin:0 0 20px}
      .content-empty{padding:24px;text-align:center;border:1px dashed var(--content-line);border-radius:15px;color:var(--content-muted)}
      .content-service-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
      .content-service-tile{display:flex;min-height:125px;flex-direction:column;align-items:flex-start;justify-content:center;gap:10px;padding:17px;border:1px solid var(--content-line);border-radius:17px;background:var(--card-background,#fff);color:inherit;text-align:left;cursor:pointer}
      .content-service-icon{width:48px;height:48px;border-radius:14px;display:grid;place-items:center;background:var(--surface-secondary,#f1f5f9);font-size:25px}
      .content-service-tile strong,.content-card-copy strong{font-size:14px}
      .content-service-tile small,.content-card-copy small{display:block;color:var(--content-muted);font-size:12px;margin-top:5px}
      .content-product-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
      .content-product-card{padding:0;overflow:hidden;border:1px solid var(--content-line);border-radius:15px;background:var(--card-background,#fff);color:inherit;text-align:left;cursor:pointer}
      .content-product-art img,.content-detail-symbol img{width:72%;height:72%;object-fit:contain;display:block}
      .content-product-art{height:116px;display:grid;place-items:center;background:linear-gradient(135deg,#e0f2fe,#eef2ff);font-size:42px}
      .content-card-copy{display:block;padding:12px;min-width:0}
      .content-technician-list{display:grid;gap:12px}
      .content-technician-card{display:flex;align-items:center;gap:13px;width:100%;padding:14px;border:1px solid var(--content-line);border-radius:16px;background:var(--card-background,#fff);color:inherit;text-align:left;cursor:pointer}
      .content-technician-avatar{width:60px;height:60px;flex:0 0 60px;border-radius:17px;background:var(--surface-secondary,#eef2ff);display:grid;place-items:center;font-size:27px}
      .content-workshop-grid{display:grid;gap:14px}
      .content-workshop-card{overflow:hidden;border:1px solid var(--content-line);border-radius:16px;background:var(--card-background,#fff)}
      .content-workshop-main{display:block;width:100%;padding:0;border:0;background:transparent;color:inherit;text-align:left;cursor:pointer}
      .content-workshop-banner{height:100px;display:flex;align-items:center;justify-content:center;gap:9px;background:linear-gradient(120deg,#dbeafe,#e0e7ff);color:#1e40af;font-size:34px}
      .content-workshop-banner small{font-size:11px;font-weight:800;letter-spacing:.12em}
      .content-map-link{display:inline-block;margin:0 12px 13px;color:var(--primary-color,#2563eb);font-size:13px;font-weight:700;text-decoration:none}
      .content-gallery-grid{columns:2;column-gap:12px}
      .content-gallery-card{display:block;width:100%;break-inside:avoid;margin:0 0 12px;padding:0;overflow:hidden;border:1px solid var(--content-line);border-radius:14px;background:var(--card-background,#fff);color:inherit;text-align:left;cursor:pointer}
      .content-gallery-card img,.content-video video{display:block;width:100%;height:auto;max-height:280px;object-fit:cover;background:var(--surface-secondary,#f1f5f9)}
      .content-video{position:relative}.content-video span{position:absolute;inset:0;display:grid;place-items:center;color:white;font-size:24px}
      .content-file{min-height:120px;display:grid;place-items:center;background:var(--surface-secondary,#f1f5f9);font-size:42px}
      .content-gallery-caption{display:block;padding:10px}.content-gallery-caption strong,.content-gallery-caption small{display:block;font-size:12px}
      .content-gallery-caption small{color:var(--content-muted);margin-top:4px}
      .content-back{border:0;background:transparent;color:var(--primary-color,#2563eb);font:inherit;font-weight:700;padding:0;margin-bottom:18px;cursor:pointer}
      .content-detail-card{padding:18px;border:1px solid var(--content-line);border-radius:16px;background:var(--card-background,#fff)}
      .content-detail-card{max-width:900px;overflow:hidden}
      .content-detail-hero{display:flex;align-items:center;gap:16px;padding:8px 0 20px;border-bottom:1px solid var(--content-line)}
      .content-detail-symbol{width:76px;height:76px;flex:0 0 76px;display:grid;place-items:center;border-radius:20px;background:var(--surface-secondary,#eef2ff);font-size:38px}
      .content-detail-kicker{margin:0 0 5px;color:var(--content-muted);font-size:11px;font-weight:800;letter-spacing:.1em;text-transform:uppercase}
      .content-detail-hero h2{margin:0;font-size:clamp(21px,4vw,29px);overflow-wrap:anywhere}
      .content-detail-subtitle{margin:6px 0 0;color:var(--content-muted);font-size:13px}
      .content-detail-tag,.content-detail-skills span{display:inline-flex;margin:8px 5px 0 0;padding:6px 10px;border-radius:999px;background:var(--surface-secondary,#eef2ff);font-size:12px}
      .content-detail-description{margin:20px 0;color:var(--content-ink);line-height:1.7}
      .content-detail-skills{margin:20px 0}.content-detail-skills h3{font-size:15px;margin:0 0 8px}.content-detail-skills span{margin:0 6px 6px 0}
      .content-detail-map,.content-detail-file{display:inline-flex;margin:8px 0 18px;padding:11px 14px;border-radius:11px;background:var(--primary-color,#2563eb);color:white;text-decoration:none;font-size:13px;font-weight:700}
      .content-detail-media{display:block;width:100%;max-height:560px;object-fit:contain;margin:18px 0;border-radius:13px;background:var(--surface-secondary,#f1f5f9)}
      .content-detail-fields{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:10px;margin-top:18px}
      .content-detail-field{min-width:0;padding:13px;border:1px solid var(--content-line);border-radius:12px;background:var(--surface-secondary,rgba(148,163,184,.06))}
      .content-detail-field span{display:block;margin-bottom:6px;color:var(--content-muted);font-size:11px;text-transform:uppercase;letter-spacing:.06em}
      .content-detail-field strong{display:block;font-size:13px;font-weight:600;overflow-wrap:anywhere}
      .content-detail-gallery .content-detail-hero{align-items:flex-start}
      @media(max-width:420px){.content-detail-hero{align-items:flex-start;gap:11px}.content-detail-symbol{width:58px;height:58px;flex-basis:58px;font-size:29px}}
      @media(min-width:680px){.content-service-grid{grid-template-columns:repeat(3,minmax(0,1fr))}.content-product-grid{grid-template-columns:repeat(3,minmax(0,1fr))}.content-technician-list{grid-template-columns:repeat(2,minmax(0,1fr))}.content-workshop-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.content-gallery-grid{columns:3}}
      @media(min-width:1000px){.content-service-grid{grid-template-columns:repeat(4,minmax(0,1fr))}.content-product-grid{grid-template-columns:repeat(4,minmax(0,1fr))}.content-workshop-grid{grid-template-columns:repeat(3,minmax(0,1fr))}.content-gallery-grid{columns:4}}

      /* Shared Slot surface finish for Home list, gallery and detail cards. */
      .content-service-tile,.content-product-card,.content-technician-card,.content-workshop-card,.content-gallery-card,.content-detail-card,.content-detail-field{border:var(--standard-card-border);border-radius:var(--standard-card-radius);background:var(--standard-card-background);box-shadow:var(--standard-card-shadow)}
      .content-service-tile,.content-product-card,.content-technician-card,.content-workshop-card,.content-gallery-card{transition:transform 180ms ease,box-shadow 180ms ease,border-color 180ms ease}
      .content-service-tile:hover,.content-product-card:hover,.content-technician-card:hover,.content-workshop-card:hover,.content-gallery-card:hover{border-color:var(--muted-color);box-shadow:var(--standard-card-shadow-hover);transform:translateY(-2px)}
      .content-service-tile:focus-visible,.content-product-card:focus-visible,.content-technician-card:focus-visible,.content-workshop-card:focus-visible,.content-gallery-card:focus-visible{outline:2px solid var(--primary-color,#2563eb);outline-offset:3px}
      @media(prefers-reduced-motion:reduce){.content-service-tile,.content-product-card,.content-technician-card,.content-workshop-card,.content-gallery-card{transition:none}.content-service-tile:hover,.content-product-card:hover,.content-technician-card:hover,.content-workshop-card:hover,.content-gallery-card:hover{transform:none}}

    `}</style>

    {loading && !isDetail ? <p role="status">Loading {config.name.toLowerCase()}...</p> : isDetail ? <>
      <button type="button" className="content-back" onClick={showList}>← Back to {config.name} List</button>
      <h1>{selected?.name || `${config.name} Details`}</h1>
      {detailLoading ? <p role="status">Loading details...</p> : selected && matchesPreference(selected, region, language) ? <section className={`content-detail-card content-detail-${viewKey}`}>
        <div className="content-detail-hero">
          <span className="content-detail-symbol">{viewKey === "service" ? (ICONS[selected.name] || "✦") : viewKey === "product" ? <ProductIcon key={selected.id} item={selected} fallback={ICONS[selected.category] || "▧"} /> : viewKey === "technician" ? "👨‍🔧" : viewKey === "workshop" ? "⌖" : selected.collection === "videos" ? "▶" : "▧"}</span>
          <div><p className="content-detail-kicker">{config.name} Details</p><h2>{selected.name || selected.title || "Untitled"}</h2>
          {viewKey === "product" && selected.category && <span className="content-detail-tag">{selected.category}</span>}
          {viewKey === "technician" && selected.specialty && <p className="content-detail-subtitle">{selected.specialty}</p>}
          {viewKey === "workshop" && selected.location && <p className="content-detail-subtitle">{selected.location}</p>}</div>
        </div>
        {selected.description && <p className="content-detail-description">{selected.description}</p>}
        {viewKey === "technician" && Array.isArray(selected.skills) && <div className="content-detail-skills"><h3>Skills & Expertise</h3><div>{selected.skills.map(skill => <span key={skill}>{skill}</span>)}</div></div>}
        {viewKey === "workshop" && selected.mapLink && <a className="content-detail-map" href={selected.mapLink} target="_blank" rel="noreferrer">Open Workshop Location ↗</a>}
        {viewKey === "gallery" && selected.file && (selected.collection === "videos"
          ? <video className="content-detail-media" src={selected.file} controls />
          : selected.collection === "files"
            ? <a className="content-detail-file" href={selected.file} target="_blank" rel="noreferrer">{selected.fileName || selected.name || "Open file"} ↗</a>
            : <img className="content-detail-media" src={selected.file} alt={selected.alt || selected.name || ""} />)}
        <div className="content-detail-fields">
          {config.detailFields.filter(field => !["name", "description", "skills", "mapLink"].includes(field) && selected[field] != null && selected[field] !== "")
            .map(field => <div className="content-detail-field" key={field}><span>{titleCase(field)}</span><strong>{Array.isArray(selected[field]) ? selected[field].join(" · ") : String(selected[field])}</strong></div>)}
        </div>
      </section> : <p className="content-empty">This item is unavailable.</p>}
    </> : <>
      <h1>{config.name}</h1>
      <p className="content-intro">{config.listPurpose || listConfig.purpose}</p>
      <input className="content-search" type="search" value={search} onChange={event => setSearch(event.target.value)} placeholder={`Search ${config.name.toLowerCase()}...`} aria-label={`Search ${config.name.toLowerCase()}`} />
      {filteredRecords.length ? <div className={`content-${viewKey}-${viewKey === "service" ? "grid" : viewKey === "product" ? "grid" : viewKey === "technician" ? "list" : viewKey === "workshop" ? "grid" : "grid"}`}>
        {filteredRecords.map(renderListItem)}
      </div> : <p className="content-empty">No public {config.name.toLowerCase()} items are available.</p>}
    </>}
    <span hidden>{detailConfig.name}</span>
  </main>;
}
