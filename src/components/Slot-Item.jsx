import { useEffect, useState, useSyncExternalStore } from "react";
import { navigate } from "../lib/Route.js";
import { supabase } from "../auth/Database.js";
import { getSlotMedia, getSlotConfigSnapshot, subscribeSlotConfig } from "../lib/Slot-Config.js";
import "./Slot-Item.css";

const NAVIGATION_MENU_EVENT = "3btechhub:navigation-menu-toggle";
const NOTIFICATION_EVENT = "3btechhub:notification-toggle";
const NAVIGATION_STATE_EVENT = "3btechhub:navigation-menu-state";
const DOCUMENT_TITLE_EVENT = "3btechhub:document-title-change";

function DefaultAvatar() {
  return <svg className="header-user-avatar-fallback" viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="18" r="18" fill="currentColor" opacity=".12" /><circle cx="18" cy="13" r="6" fill="currentColor" /><path d="M6.5 31c.8-6.1 5.2-9.5 11.5-9.5s10.7 3.4 11.5 9.5" fill="currentColor" /></svg>;
}
function UserAvatar({ user }) {
  const metadata = user?.user_metadata || {};
  const avatarUrl = metadata.avatar_url || metadata.picture || metadata.profile_picture || metadata.photo_url || user?.identities?.[0]?.identity_data?.avatar_url || "";
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [avatarUrl]);
  return avatarUrl && !failed ? <img className="header-user-avatar" src={avatarUrl} alt="" onError={() => setFailed(true)} /> : <DefaultAvatar />;
}
function BuiltinIcon({ name, brandLogo, navigationOpen, user, displayMode }) {
  const common = { fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round" };
  if (name === "brand-mark") return displayMode === "avatar" ? <UserAvatar user={user} /> : brandLogo ? <img className="header-brand-mark-image" src={brandLogo} alt="" /> : <span className="header-brand-mark" aria-hidden="true">3B</span>;
  if (name === "notification") return <svg viewBox="0 0 24 24" aria-hidden="true"><path {...common} d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4" /></svg>;
  if (name === "home") return <svg viewBox="0 0 24 24" aria-hidden="true"><path {...common} d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-6v-7h-4v7H4a1 1 0 0 1-1-1z" /></svg>;
  if (name === "account") return <svg viewBox="0 0 24 24" aria-hidden="true"><circle {...common} cx="12" cy="8" r="4" /><path {...common} d="M4 21a8 8 0 0 1 16 0" /></svg>;
  if (name === "root") return <svg viewBox="0 0 24 24" aria-hidden="true"><path {...common} d="M12 3v18M3 12h18M5.6 5.6l12.8 12.8M18.4 5.6 5.6 18.4" /><circle {...common} cx="12" cy="12" r="3" /></svg>;
  if (name === "service") return <svg viewBox="0 0 24 24" aria-hidden="true"><path {...common} d="M14 6a5 5 0 0 0-6.5 6.5L3 17l4 4 4.5-4.5A5 5 0 0 0 18 10l-3 3-4-4z" /></svg>;
  if (name === "product") return <svg viewBox="0 0 24 24" aria-hidden="true"><path {...common} d="m12 3 9 5-9 5-9-5 9-5zM3 12l9 5 9-5M3 16l9 5 9-5" /></svg>;
  if (name === "navigation") return navigationOpen ? <svg viewBox="0 0 24 24" aria-hidden="true"><path {...common} d="m6 6 12 12M18 6 6 18" /></svg> : <svg viewBox="0 0 24 24" aria-hidden="true"><path {...common} d="M4 6h16M4 12h16M4 18h16" /></svg>;
  return null;
}
function runAction(action) {
  if (!action || action.type === "none") return;
  if (action.type === "navigate" && action.path) navigate(action.path);
  if (action.type === "external-link" && action.url) window.open(action.url, "_blank", "noopener,noreferrer");
  if (action.type === "open-panel") {
    if (action.panel === "navigation") window.dispatchEvent(new Event(NAVIGATION_MENU_EVENT));
    if (action.panel === "notification") window.dispatchEvent(new Event(NOTIFICATION_EVENT));
    if (action.panel === "services" || action.panel === "products") window.dispatchEvent(new CustomEvent("3btechhub:footer-list-toggle", { detail: { panel: action.panel } }));
  }
  if (action.type === "trigger" && action.eventName) window.dispatchEvent(new CustomEvent("3btechhub:slot-trigger", { detail: { name: action.eventName, payload: action.payload || "" } }));
}

export default function SlotItem({ item, area, user = null, displayMode, rotationTick = 0 }) {
  useSyncExternalStore(subscribeSlotConfig, getSlotConfigSnapshot, () => "server");
  const [navigationOpen, setNavigationOpen] = useState(false);
  const [currentDocumentTitle, setCurrentDocumentTitle] = useState(() => typeof document !== "undefined" ? document.title.trim() : "");
  const [titleDisplayMode, setTitleDisplayMode] = useState("document");
  useEffect(() => {
    const updateTitle = (event) => {
      setCurrentDocumentTitle(String(event.detail?.title || document.title).trim());
      setTitleDisplayMode("document");
    };
    window.addEventListener(DOCUMENT_TITLE_EVENT, updateTitle);
    return () => window.removeEventListener(DOCUMENT_TITLE_EVENT, updateTitle);
  }, []);
  useEffect(() => { const update = (event) => setNavigationOpen(Boolean(event.detail?.open)); window.addEventListener(NAVIGATION_STATE_EVENT, update); return () => window.removeEventListener(NAVIGATION_STATE_EVENT, update); }, []);
  const [brandRecords, setBrandRecords] = useState(() => { try { return JSON.parse(localStorage.getItem("3btechhub:manager:brand-settings") || "[]"); } catch { return []; } });
  useEffect(() => {
    let active = true;
    const refresh = () => { try { setBrandRecords(JSON.parse(localStorage.getItem("3btechhub:manager:brand-settings") || "[]")); } catch { setBrandRecords([]); } };
    Promise.all([
      supabase.from("app_records").select("record_id,data").eq("collection", "brand-settings"),
      supabase.from("app_records").select("record_id,data").eq("collection", "images"),
    ]).then(([brandResult, imageResult]) => {
      if (!active) return;
      if (!brandResult.error && brandResult.data) {
        const nextRecords = brandResult.data.map((row) => ({ ...row.data, id: row.record_id }));
        localStorage.setItem("3btechhub:manager:brand-settings", JSON.stringify(nextRecords));
        setBrandRecords(nextRecords);
      }
      if (!imageResult.error && imageResult.data) localStorage.setItem("3btechhub:manager:images", JSON.stringify(imageResult.data.map((row) => ({ ...row.data, id: row.record_id }))));
    });
    window.addEventListener("3btechhub:management-change", refresh);
    window.addEventListener("storage", refresh);
    return () => { active = false; window.removeEventListener("3btechhub:management-change", refresh); window.removeEventListener("storage", refresh); };
  }, []);
  const logoRecord = brandRecords.find((entry) => entry.type === "Logo");
  const faviconRecord = brandRecords.find((entry) => entry.type === "Favicon");
  const imageLibrary = (() => { try { return JSON.parse(localStorage.getItem("3btechhub:manager:images") || "[]"); } catch { return []; } })();
  const brandLogo = logoRecord?.file || imageLibrary.find((entry) => entry.id === (logoRecord?.mediaId || logoRecord?.media?.[0]))?.file || "";
  const brandTitle = brandRecords.find((entry) => entry.type === "Brand Title")?.value || "";
  const favicon = faviconRecord?.file || imageLibrary.find((entry) => entry.id === (faviconRecord?.mediaId || faviconRecord?.media?.[0]))?.file || "";
  useEffect(() => {
    let link = document.querySelector("link[rel~='icon']");
    if (!favicon) {
      if (link?.dataset.brandManaged === "true") {
        if (link.dataset.originalHref) link.href = link.dataset.originalHref;
        else link.remove();
        delete link.dataset.brandManaged;
        delete link.dataset.originalHref;
      }
      return;
    }
    if (!link) { link = document.createElement("link"); link.rel = "icon"; document.head.appendChild(link); }
    if (link.dataset.brandManaged !== "true") link.dataset.originalHref = link.href || "";
    link.dataset.brandManaged = "true";
    link.href = favicon;
  }, [favicon]);
  const selectedMedia = getSlotMedia().find((entry) => entry.id === item.mediaId);
  const selectedMediaUrl = selectedMedia?.dataUrl || selectedMedia?.url;
  const metadata = user?.user_metadata || {};
  const userName = metadata.display_name || metadata.full_name || metadata.name || metadata.user_name || user?.email?.split("@")[0] || "";
  const documentTitle = currentDocumentTitle;
  const hasBrandTitle = Boolean(brandTitle || item.value);
  const hasDocumentTitle = Boolean(documentTitle);

  // A route change always gives the Document Title immediate priority.
  // During an unchanged route, Document Title and Brand Title alternate in five-second turns.
  useEffect(() => {
    if (item.builtin !== "brand-title") return;
    if (!hasDocumentTitle && hasBrandTitle) {
      setTitleDisplayMode("brand");
      return;
    }
    if (hasDocumentTitle) {
      const timer = window.setTimeout(() => {
        setTitleDisplayMode((mode) => mode === "document" && hasBrandTitle ? "brand" : "document");
      }, 5000);
      return () => window.clearTimeout(timer);
    }
  }, [item.builtin, hasBrandTitle, hasDocumentTitle, titleDisplayMode]);

  const activeTitleMode = item.builtin === "brand-title" ? titleDisplayMode : displayMode;
  const titleContent = activeTitleMode === "document" && documentTitle
    ? documentTitle
    : (brandTitle || item.value || item.label);
  const content = item.type === "text"
    ? <span className="slot-custom-text">{item.builtin === "brand-title" ? titleContent : (item.value || item.label)}</span>
    : item.type === "image" || item.type === "icon"
      ? selectedMediaUrl
        ? <img className={item.type === "icon" ? "slot-custom-icon" : "slot-custom-image"} src={selectedMediaUrl} alt={item.label} />
        : item.builtin ? <BuiltinIcon name={item.builtin} brandLogo={brandLogo} navigationOpen={navigationOpen} user={user} displayMode={displayMode} /> : <span className="slot-missing-media" aria-hidden="true">＋</span>
      : null;
  const className = area === "footer" ? "footer-icon-button" : "header-icon-button";
  const slotAction = item.builtin === "brand-mark"
    ? { type: "navigate", path: displayMode === "avatar" ? "/account" : "/home" }
    : item.action;
  const slotLabel = item.builtin === "brand-mark"
    ? (displayMode === "avatar" ? "Account" : "Home")
    : item.builtin === "navigation" && navigationOpen ? "Close navigation menu" : item.label;
  if (slotAction?.type && slotAction.type !== "none") return <button className={className} type="button" aria-label={slotLabel} aria-expanded={item.builtin === "navigation" ? navigationOpen : undefined} data-navigation-trigger={item.builtin === "navigation" ? "" : undefined} onClick={() => runAction(slotAction)}>{content}</button>;
  return <span className={"slot-item-static " + className} aria-label={item.label}>{content}</span>;
}
