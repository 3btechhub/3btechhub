import { supabase } from "../auth/Database.js";
export const DEFAULT_SLOT_CONFIG = {
  header: [
    { id: "brand-mark", builtin: "brand-mark", label: "Brand Logo", type: "icon", value: "", mediaId: "", action: { type: "navigate", path: "/home" } },
    { id: "brand-title", builtin: "brand-title", label: "Brand Title", type: "text", value: "3B TECH HUB", mediaId: "", action: { type: "none" } },
    { id: "notification", builtin: "notification", label: "Notification", type: "icon", value: "", mediaId: "", action: { type: "open-panel", panel: "notification" } },
  ],
  footer: [
    { id: "home", builtin: "home", label: "Home", type: "icon", value: "", mediaId: "", action: { type: "navigate", path: "/home" } },
    { id: "service", builtin: "service", label: "Services", type: "icon", value: "", mediaId: "", action: { type: "open-panel", panel: "services" } },
    { id: "product", builtin: "product", label: "Products", type: "icon", value: "", mediaId: "", action: { type: "open-panel", panel: "products" } },
    { id: "account", builtin: "account", label: "Account", type: "icon", value: "", mediaId: "", action: { type: "navigate", path: "/account" } },
    { id: "navigation", builtin: "navigation", label: "Navigation Menu", type: "icon", value: "", mediaId: "", action: { type: "open-panel", panel: "navigation" } },
  ],
};

const STORAGE_KEY = "3btechhub:slot-config";
const MEDIA_KEY = "3btechhub:slot-media";
const CHANGE_EVENT = "3btechhub:slot-config-change";
const legacyItems = Object.fromEntries([...DEFAULT_SLOT_CONFIG.header, ...DEFAULT_SLOT_CONFIG.footer].map((item) => [item.id, item]));

if (typeof window !== "undefined") {
  Promise.all([
    supabase.from("app_records").select("data").eq("collection", "slot-config").eq("record_id", "global").maybeSingle(),
    supabase.from("app_records").select("record_id,data").eq("collection", "slot-media"),
  ]).then(([configResult, mediaResult]) => {
    if (!configResult.error && configResult.data?.data) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(configResult.data.data));
      window.dispatchEvent(new Event(CHANGE_EVENT));
    }
    if (!mediaResult.error && mediaResult.data) {
      window.localStorage.setItem(MEDIA_KEY, JSON.stringify(mediaResult.data.map((row) => ({ ...row.data, id: row.record_id }))));
      window.dispatchEvent(new Event(CHANGE_EVENT));
    }
  });
}

function normalizeItem(item) {
  if (typeof item === "string") {
    const legacy = legacyItems[item];
    return legacy ? { ...legacy, action: { ...legacy.action } } : null;
  }
  if (!item || typeof item !== "object" || !item.id) return null;
  return {
    id: String(item.id),
    builtin: item.builtin || "",
    label: String(item.label || "Slot Item"),
    type: ["text", "icon", "image"].includes(item.type) ? item.type : "text",
    value: String(item.value || ""),
    mediaId: String(item.mediaId || ""),
    action: item.action && typeof item.action === "object" ? item.action : { type: "none" },
  };
}

function readRawConfig() {
  if (typeof window === "undefined") return JSON.stringify(DEFAULT_SLOT_CONFIG);
  try {
    return window.localStorage.getItem(STORAGE_KEY) || JSON.stringify(DEFAULT_SLOT_CONFIG);
  } catch {
    return JSON.stringify(DEFAULT_SLOT_CONFIG);
  }
}

function normalizeFooterItems(items) {
  const existing = new Map((Array.isArray(items) ? items : []).map((item) => [typeof item === "string" ? item : item?.id, item]));
  return DEFAULT_SLOT_CONFIG.footer.map((base) => {
    const saved = normalizeItem(existing.get(base.id));
    return saved ? { ...base, ...saved, action: saved.action || base.action } : normalizeItem(base);
  });
}

export function getSlotConfig() {
  try {
    const parsed = JSON.parse(readRawConfig());
    return {
      header: (Array.isArray(parsed.header) ? parsed.header : DEFAULT_SLOT_CONFIG.header).map(normalizeItem).filter(Boolean),
      footer: normalizeFooterItems(parsed.footer),
    };
  } catch {
    return {
      header: DEFAULT_SLOT_CONFIG.header.map(normalizeItem),
      footer: DEFAULT_SLOT_CONFIG.footer.map(normalizeItem),
    };
  }
}

export function subscribeSlotConfig(callback) {
  if (typeof window === "undefined") return () => {};
  window.addEventListener(CHANGE_EVENT, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(CHANGE_EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}

export function getSlotConfigSnapshot() {
  if (typeof window === "undefined") return readRawConfig();
  let media = "[]";
  try { media = window.localStorage.getItem(MEDIA_KEY) || "[]"; } catch {}
  return JSON.stringify({ config: readRawConfig(), media });
}

export function saveSlotConfig(nextConfig) {
  const safeConfig = {
    header: nextConfig.header.map(normalizeItem).filter(Boolean),
    footer: nextConfig.footer.map(normalizeItem).filter(Boolean),
  };
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(safeConfig));
    supabase.from("app_records").upsert({ collection: "slot-config", record_id: "global", data: safeConfig }, { onConflict: "collection,record_id" }).then(() => {});
    window.dispatchEvent(new Event(CHANGE_EVENT));
    return { success: true };
  } catch {
    return { success: false, error: "Storage is full or unavailable. Try a smaller image." };
  }
}

export function getSlotMedia() {
  if (typeof window === "undefined") return [];
  try {
    const value = JSON.parse(window.localStorage.getItem(MEDIA_KEY) || "[]");
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}

export function saveSlotMedia(media) {
  try {
    const previous = getSlotMedia();
    const nextIds = new Set(media.map((item) => item.id));
    const removed = previous.filter((item) => !nextIds.has(item.id));
    window.localStorage.setItem(MEDIA_KEY, JSON.stringify(media));
    Promise.all([
      ...media.map((item) => supabase.from("app_records").upsert({ collection: "slot-media", record_id: item.id, data: item }, { onConflict: "collection,record_id" })),
      ...removed.map((item) => supabase.from("app_records").delete().eq("collection", "slot-media").eq("record_id", item.id)),
    ]).then(() => {});
    window.dispatchEvent(new Event(CHANGE_EVENT));
    return { success: true };
  } catch {
    return { success: false, error: "Media storage is full. Use a smaller image." };
  }
}

export function resetSlotConfig() {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
    supabase.from("app_records").delete().eq("collection", "slot-config").eq("record_id", "global").then(() => {});
    window.dispatchEvent(new Event(CHANGE_EVENT));
    return { success: true };
  } catch {
    return { success: false, error: "Unable to reset slot settings in this browser." };
  }
}
