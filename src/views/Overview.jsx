import { useEffect, useState } from "react";
import { supabase } from "../auth/Database.js";
import { navigate } from "../lib/Route.js";
import servicesList from "../data/services.js";
import products from "../data/products.js";
import technicians from "../data/technicians.js";
import workshops from "../data/workshops.js";

const collectionKeys = ["services"];
const galleryCollections = ["images", "videos", "icons", "files"];

function readPublicGallery() {
  const region = localStorage.getItem("3btechhub:active-region") || "Global";
  const language = localStorage.getItem("3btechhub:active-language") || "English";
  return galleryCollections.flatMap(collection => {
    try {
      return JSON.parse(localStorage.getItem(`3btechhub:manager:${collection}`) || "[]")
        .filter(item => item.visibility === "Public" &&
          (!item.region || item.region === "Global" || region === "Global" || item.region === region) &&
          (!item.language || item.language === language))
        .map(item => ({ ...item, collection }));
    } catch { return []; }
  });
}

function readPublicServices() {
  try {
    const activeRegion = localStorage.getItem("3btechhub:active-region") || "Global";
    const language = localStorage.getItem("3btechhub:active-language") || "English";
    return JSON.parse(localStorage.getItem("3btechhub:manager:services") || "[]")
      .filter(item =>
        item.visibility === "Public" &&
        (!item.region || item.region === "Global" || activeRegion === "Global" || item.region === activeRegion) &&
        (!item.language || item.language === language)
      );
  } catch {
    return [];
  }
}

function OverviewSection({ title, children, emptyMessage }) {
  return (
    <section style={{ marginBottom: 28 }}>
      <h2 style={{ marginBottom: 12 }}>{title}</h2>
      {children || <p>{emptyMessage}</p>}
    </section>
  );
}

function RecordGrid({ records, renderRecord }) {
  if (!records.length) return null;
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 14 }}>
      {records.map((record, index) => (
        <article key={record.id || record.name || index} style={{ padding: 16, border: "1px solid #cbd5e1", borderRadius: 8 }}>
          {renderRecord(record)}
        </article>
      ))}
    </div>
  );
}

export default function Overview() {
  const [services, setServices] = useState(readPublicServices);
  const [gallery, setGallery] = useState(readPublicGallery);

  useEffect(() => {
    let active = true;
    const refresh = async () => {
      const region = localStorage.getItem("3btechhub:active-region") || "Global";
      const language = localStorage.getItem("3btechhub:active-language") || "English";
      const { data, error } = await supabase
        .from("app_records")
        .select("collection,record_id,data")
        .in("collection", [...collectionKeys, ...galleryCollections])
        .eq("visibility", "Public");

      if (!active) return;
      if (!error && data) {
        setGallery(data.filter(row => galleryCollections.includes(row.collection))
          .map(row => ({ ...row.data, id: row.record_id, collection: row.collection }))
          .filter(item => (!item.region || item.region === "Global" || region === "Global" || item.region === region) && (!item.language || item.language === language)));
        setServices(data
          .filter(row => row.collection === "services")
          .map(row => ({ ...row.data, id: row.record_id }))
          .filter(item =>
            (!item.region || item.region === "Global" || region === "Global" || item.region === region) &&
            (!item.language || item.language === language)
          )
        );
      } else {
        setServices(readPublicServices());
        setGallery(readPublicGallery());
      }
    };

    refresh();
    window.addEventListener("storage", refresh);
    window.addEventListener("3btechhub:management-change", refresh);
    return () => {
      active = false;
      window.removeEventListener("storage", refresh);
      window.removeEventListener("3btechhub:management-change", refresh);
    };
  }, []);

  return (
    <main style={{ padding: 24 }}>
      <h1>Overview</h1>

      <OverviewSection title="Service" emptyMessage="No public services are available.">
        <RecordGrid records={[...servicesList, ...services]} renderRecord={service => (
          <>
            <h3>{service.name}</h3>
            {service.description && <p>{service.description}</p>}
          </>
        )} />
      </OverviewSection>

      <OverviewSection title="Product" emptyMessage="No products are available.">
        <RecordGrid records={products} renderRecord={product => (
          <>
            <h3>{product.name}</h3>
            {product.category && <p>{product.category}</p>}
          </>
        )} />
      </OverviewSection>

      <OverviewSection title="Technician" emptyMessage="No technicians are available.">
        <RecordGrid records={technicians} renderRecord={technician => (
          <>
            <h3>{technician.name}</h3>
            <p>{technician.skills.join(", ")}</p>
            <small>{technician.workshop}</small>
          </>
        )} />
      </OverviewSection>

      <OverviewSection title="Workshop" emptyMessage="No workshops are available.">
        <RecordGrid records={workshops} renderRecord={workshop => (
          <>
            <h3>{workshop.name}</h3>
            <p>{workshop.technician}</p>
            <p>{workshop.skills.join(", ")}</p>
            <p>{workshop.location}</p>
            <a href={workshop.mapLink} target="_blank" rel="noreferrer">View Location</a>
          </>
        )} />
      </OverviewSection>

      <OverviewSection title="Gallery" emptyMessage="No public gallery items are available.">
        <RecordGrid records={gallery} renderRecord={item => (
          <button type="button" onClick={() => navigate(`/home/gallery?id=${encodeURIComponent(item.id)}&collection=${encodeURIComponent(item.collection)}`)} style={{ width: "100%", textAlign: "left", border: 0, padding: 0, background: "transparent", color: "inherit", cursor: "pointer" }}>
            {item.file && ["images", "icons"].includes(item.collection) && <img src={item.file} alt={item.alt || item.name || ""} style={{ width: "100%", height: 140, objectFit: "cover" }} />}
            {item.file && item.collection === "videos" && <video src={item.file} muted style={{ width: "100%", height: 140, objectFit: "cover" }} />}
            <h3>{item.name || item.title || "Untitled"}</h3>
            {item.description && <p>{item.description}</p>}
            {item.collection === "files" && <small>{item.fileName || "File"}</small>}
          </button>
        )} />
      </OverviewSection>
    </main>
  );
}
