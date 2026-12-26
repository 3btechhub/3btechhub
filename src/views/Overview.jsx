import { useEffect, useState } from "react";
import { supabase } from "../auth/Database.js";
import { navigate } from "../lib/Route.js";
import servicesList from "../data/services.js";
import productCatalog from "../data/products.js";
import technicians from "../data/technicians.js";
import workshops from "../data/workshops.js";

const collectionKeys = ["services"];
const galleryCollections = ["images", "videos", "icons", "files"];

const serviceIcons = {
  Buy: "🛒",
  Sell: "💰",
  Repair: "🔧",
  "Home Delivery": "🚚"
};

const categoryIcons = {
  Television: "📺",
  Phone: "📱",
  Satellite: "🛰️"
};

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

function SectionHeading({ title, subtitle, path }) {
  return (
    <div className="overview-heading">
      <div>
        <button type="button" className="overview-section-title" onClick={() => navigate(path)}>{title}</button>
        {subtitle && <p>{subtitle}</p>}
      </div>
      <button type="button" className="overview-view-all" onClick={() => navigate(path)}>
        View All <span aria-hidden="true">→</span>
      </button>
    </div>
  );
}

function EmptyState({ children }) {
  return <p className="overview-empty">{children}</p>;
}

function GalleryItem({ item }) {
  return (
    <button
      type="button"
      className="gallery-item"
      onClick={() => navigate(`/home/gallery?id=${encodeURIComponent(item.id)}&collection=${encodeURIComponent(item.collection)}`)}
      aria-label={`Open ${item.name || item.title || "gallery item"}`}
    >
      {item.file && ["images", "icons"].includes(item.collection)
        ? <img src={item.file} alt={item.alt || item.name || ""} loading="lazy" />
        : item.file && item.collection === "videos"
          ? <div className="gallery-video"><video src={item.file} muted preload="metadata" /><span>▶</span></div>
          : <div className="gallery-file">{item.collection === "files" ? "▤" : "▧"}</div>}
      <span className="gallery-caption">
        <strong>{item.name || item.title || "Untitled"}</strong>
        {item.collection === "files" && <small>{item.fileName || "File"}</small>}
      </span>
    </button>
  );
}

export default function Overview() {
  const [services, setServices] = useState(readPublicServices);
  const [gallery, setGallery] = useState(readPublicGallery);
  const [featuredProducts, setFeaturedProducts] = useState(() => productCatalog.map((item, index) => ({ ...item, id: `static-product-${index}` })));

  useEffect(() => {
    let active = true;
    const refresh = async () => {
      const region = localStorage.getItem("3btechhub:active-region") || "Global";
      const language = localStorage.getItem("3btechhub:active-language") || "English";
      const { data, error } = await supabase
        .from("app_records")
        .select("collection,record_id,data")
        .in("collection", [...collectionKeys, "products", ...galleryCollections])
        .eq("visibility", "Public");

      if (!active) return;
      if (!error && data) {
        const managedProducts = data.filter(row => row.collection === "products")
          .map(row => ({ ...row.data, id: row.record_id, collection: "products" }));
        const mergedProducts = new Map(productCatalog.map((item, index) => [`static-product-${index}`, { ...item, id: `static-product-${index}` }]));
        managedProducts.forEach(item => mergedProducts.set(item.id, item));
        setFeaturedProducts([...mergedProducts.values()].filter(item =>
          (!item.region || item.region === "Global" || region === "Global" || item.region === region) &&
          (!item.language || item.language === language) &&
          (!item.visibility || item.visibility === "Public")
        ));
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
        setFeaturedProducts(productCatalog.map((item, index) => ({ ...item, id: `static-product-${index}` })));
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

  const allServices = [...servicesList, ...services];

  return (
    <main className="overview-page">
      <style>{`
        .overview-page{--overview-ink:var(--text-color,#172033);--overview-muted:var(--muted-color,#64748b);--overview-line:var(--border-color,#e2e8f0);padding:clamp(16px,3vw,28px);color:var(--overview-ink);min-width:0}
        .overview-page *{box-sizing:border-box}
        .overview-page h1{font-size:clamp(25px,4vw,32px);margin:0 0 26px;font-weight:750;letter-spacing:-.03em}
        .overview-section{margin:0 0 34px;min-width:0}
        .overview-heading{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:15px}
        .overview-section-title{border:0;padding:0;background:transparent;color:inherit;text-align:left;font:inherit;font-size:19px;font-weight:750;letter-spacing:-.02em;cursor:pointer}.overview-section-title:focus-visible{outline:2px solid var(--primary-color,#2563eb);outline-offset:4px;border-radius:3px}
        .overview-heading p{margin:4px 0 0;color:var(--overview-muted);font-size:13px}
        .overview-view-all{border:0;background:transparent;color:var(--primary-color,#2563eb);font:inherit;font-size:13px;font-weight:700;white-space:nowrap;cursor:pointer;padding:8px 0 8px 8px}
        .overview-view-all span{font-size:17px;margin-left:3px}
        .overview-empty{padding:20px;border:1px dashed var(--overview-line);border-radius:14px;color:var(--overview-muted);font-size:14px;text-align:center}
        .service-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
        .service-tile{width:100%;min-height:112px;cursor:pointer;color:inherit;font:inherit;border:1px solid var(--overview-line);border-radius:17px;background:var(--card-background, #fff);display:flex;flex-direction:column;align-items:flex-start;justify-content:center;gap:9px;padding:17px;text-align:left;box-shadow:0 4px 14px rgba(15,23,42,.045)}
        .service-icon{width:43px;height:43px;border-radius:13px;background:var(--surface-secondary,#f1f5f9);display:grid;place-items:center;font-size:23px}
        .service-tile strong{font-size:14px}
        .product-carousel{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(148px,42%);gap:12px;overflow-x:auto;padding:2px 2px 12px;scroll-snap-type:x mandatory;overscroll-behavior-inline:contain}
        .product-card{display:block;width:100%;padding:0;text-align:left;color:inherit;cursor:pointer;font:inherit;scroll-snap-align:start;min-width:0;overflow:hidden;border:1px solid var(--overview-line);border-radius:16px;background:var(--card-background,#fff)}
        .product-art{height:112px;display:grid;place-items:center;background:linear-gradient(135deg,#e0f2fe,#eef2ff);font-size:43px}
        .product-art img{width:76px;height:76px;object-fit:contain;display:block}
        .product-info{padding:12px}
        .product-info strong{display:block;font-size:14px;line-height:1.35}
        .product-info small{display:block;margin-top:5px;color:var(--overview-muted);font-size:12px}
        .technician-list,.workshop-list{display:grid;gap:12px}
        .technician-card{width:100%;text-align:left;color:inherit;cursor:pointer;font:inherit;display:flex;align-items:center;gap:14px;padding:15px;border:1px solid var(--overview-line);border-radius:17px;background:var(--card-background,#fff);box-shadow:0 4px 14px rgba(15,23,42,.04)}
        .technician-avatar{width:62px;height:62px;flex:0 0 62px;border-radius:18px;background:var(--surface-secondary,#eef2ff);display:grid;place-items:center;font-size:27px}
        .technician-info{min-width:0}
        .technician-info h3,.workshop-info h3{font-size:15px;margin:0 0 5px}
        .technician-info p,.workshop-info p{font-size:12px;color:var(--overview-muted);margin:4px 0;line-height:1.45}
        .technician-info .technician-workshop{font-weight:600;color:var(--overview-ink)}
        .workshop-card{overflow:hidden;border:1px solid var(--overview-line);border-radius:17px;background:var(--card-background,#fff)}
        .workshop-banner{height:104px;display:flex;align-items:center;justify-content:center;gap:10px;background:linear-gradient(120deg,#dbeafe,#e0e7ff);color:#1e40af;font-size:35px}
        .workshop-banner span{font-size:12px;font-weight:750;letter-spacing:.12em}
        .workshop-info{padding:14px}.workshop-open{display:block;width:100%;padding:0;border:0;background:transparent;color:inherit;text-align:left;cursor:pointer;font:inherit}
        .workshop-location{display:flex;align-items:flex-start;gap:7px}
        .workshop-map{display:inline-flex;margin-top:8px;color:var(--primary-color,#2563eb);font-size:13px;font-weight:700;text-decoration:none}
        .gallery-masonry{columns:2;column-gap:12px}
        .gallery-item{display:block;width:100%;break-inside:avoid;margin:0 0 12px;padding:0;overflow:hidden;text-align:left;border:1px solid var(--overview-line);border-radius:14px;background:var(--card-background,#fff);color:inherit;cursor:pointer}
        .gallery-item img,.gallery-video video{display:block;width:100%;height:auto;max-height:260px;object-fit:cover;background:var(--surface-secondary,#f1f5f9)}
        .gallery-video{position:relative}
        .gallery-video span{position:absolute;inset:0;display:grid;place-items:center;color:white;font-size:24px;text-shadow:0 1px 5px #000}
        .gallery-file{min-height:115px;display:grid;place-items:center;background:var(--surface-secondary,#f1f5f9);font-size:40px;color:var(--overview-muted)}
        .gallery-caption{display:block;padding:10px 11px}
        .gallery-caption strong{display:block;font-size:12px;overflow-wrap:anywhere}
        .gallery-caption small{display:block;margin-top:4px;color:var(--overview-muted);font-size:11px}
        @media(min-width:700px){.service-grid{grid-template-columns:repeat(4,minmax(0,1fr))}.product-carousel{grid-auto-columns:190px}.technician-list{grid-template-columns:repeat(2,minmax(0,1fr))}.workshop-list{grid-template-columns:repeat(2,minmax(0,1fr))}.gallery-masonry{columns:3}}
        @media(min-width:1050px){.gallery-masonry{columns:4}.workshop-list{grid-template-columns:repeat(3,minmax(0,1fr))}}

        /* Shared Slot surface finish across Overview content cards. */
        .service-tile,.product-card,.technician-card,.workshop-card,.gallery-item{border:var(--standard-card-border);border-radius:var(--standard-card-radius);background:var(--standard-card-background);box-shadow:var(--standard-card-shadow);transition:var(--standard-card-transition)}
        .service-tile:hover,.product-card:hover,.technician-card:hover,.workshop-card:hover,.gallery-item:hover{border-color:var(--muted-color);box-shadow:var(--standard-card-shadow-hover);transform:translateY(-2px)}
        .service-tile:focus-visible,.product-card:focus-visible,.technician-card:focus-visible,.workshop-card:focus-within,.gallery-item:focus-visible{outline:2px solid var(--primary-color,#2563eb);outline-offset:3px}
        @media(prefers-reduced-motion:reduce){.service-tile,.product-card,.technician-card,.workshop-card,.gallery-item{transition:none}.service-tile:hover,.product-card:hover,.technician-card:hover,.workshop-card:hover,.gallery-item:hover{transform:none}}

      `}</style>

      <section className="overview-section">
        <SectionHeading title="Our Services" subtitle="What can we do for you?" path="/home/service" />
        {allServices.length ? (
          <div className="service-grid">
            {allServices.map((service, index) => (
              <button type="button" className="service-tile" key={service.id || service.name || index} onClick={() => navigate(`/home/service?id=${encodeURIComponent(service.id || `static-service-${index}`)}&collection=services`)}>
                <span className="service-icon" aria-hidden="true">{serviceIcons[service.name] || "✦"}</span>
                <strong>{service.name}</strong>
              </button>
            ))}
          </div>
        ) : <EmptyState>No public services are available.</EmptyState>}
      </section>

      <section className="overview-section">
        <SectionHeading title="Featured Products" subtitle="Explore our product collection" path="/home/product" />
        {featuredProducts.length ? (
          <div className="product-carousel">
            {featuredProducts.map((product, index) => (
              <button type="button" className="product-card" key={product.id || product.name || index} onClick={() => navigate(`/home/product?id=${encodeURIComponent(product.id || `static-product-${index}`)}&collection=products`)}>
                <div className="product-art" aria-hidden="true">{product.icon ? <img src={product.icon} alt="" loading="lazy" /> : (categoryIcons[product.category] || "▧")}</div>
                <div className="product-info">
                  <strong>{product.name}</strong>
                  {product.category && <small>{product.category}</small>}
                </div>
              </button>
            ))}
          </div>
        ) : <EmptyState>No products are available.</EmptyState>}
      </section>

      <section className="overview-section">
        <SectionHeading title="Our Technicians" subtitle="Meet our service specialists" path="/home/technician" />
        {technicians.length ? (
          <div className="technician-list">
            {technicians.map((technician, index) => (
              <button type="button" className="technician-card" key={technician.id || technician.name || index} onClick={() => navigate(`/home/technician?id=${encodeURIComponent(technician.id || `static-technician-${index}`)}&collection=technicians`)}>
                <div className="technician-avatar" aria-hidden="true">👨‍🔧</div>
                <div className="technician-info">
                  <h3>{technician.name}</h3>
                  <p>{(technician.skills || []).join(" · ")}</p>
                  <p className="technician-workshop">{technician.workshop}</p>
                </div>
              </button>
            ))}
          </div>
        ) : <EmptyState>No technicians are available.</EmptyState>}
      </section>

      <section className="overview-section">
        <SectionHeading title="Our Workshops" subtitle="Find a nearby service center" path="/home/workshop" />
        {workshops.length ? (
          <div className="workshop-list">
            {workshops.map((workshop, index) => (
              <article className="workshop-card" key={workshop.id || workshop.name || index}>
                <button type="button" className="workshop-open" onClick={() => navigate(`/home/workshop?id=${encodeURIComponent(workshop.id || `static-workshop-${index}`)}&collection=workshops`)}>
                  <div className="workshop-banner" aria-hidden="true">⌖ <span>3B TECH HUB</span></div>
                  <div className="workshop-info">
                    <h3>{workshop.name}</h3>
                    <p>Technician: {workshop.technician}</p>
                    <p>Skills: {(workshop.skills || []).join(" · ")}</p>
                    <p className="workshop-location">⌖ <span>{workshop.location}</span></p>
                  </div>
                </button>
                <div className="workshop-info" style={{ paddingTop: 0 }}>
                  <a className="workshop-map" href={workshop.mapLink} target="_blank" rel="noreferrer">View Location →</a>
                </div>
              </article>
            ))}
          </div>
        ) : <EmptyState>No workshops are available.</EmptyState>}
      </section>

      <section className="overview-section">
        <SectionHeading title="Our Gallery" subtitle="Photos, videos and media" path="/home/gallery" />
        {gallery.length ? (
          <div className="gallery-masonry">
            {gallery.map((item, index) => <GalleryItem item={item} key={item.id || item.name || index} />)}
          </div>
        ) : <EmptyState>No public gallery items are available.</EmptyState>}
      </section>
    </main>
  );
}
