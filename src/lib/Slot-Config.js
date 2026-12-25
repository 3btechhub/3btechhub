export const DEFAULT_SLOT_CONFIG = {
  header: ["brand-mark", "brand-title", "notification"],
  footer: ["home", "account", "root", "navigation"],
};

const STORAGE_KEY = "3btechhub:slot-config";
const CHANGE_EVENT = "3btechhub:slot-config-change";

function readRawConfig() {
  if (typeof window === "undefined") return JSON.stringify(DEFAULT_SLOT_CONFIG);
  try {
    return window.localStorage.getItem(STORAGE_KEY) || JSON.stringify(DEFAULT_SLOT_CONFIG);
  } catch {
    return JSON.stringify(DEFAULT_SLOT_CONFIG);
  }
}

export function getSlotConfig() {
  try {
    const parsed = JSON.parse(readRawConfig());
    return {
      header: Array.isArray(parsed.header) ? parsed.header : [...DEFAULT_SLOT_CONFIG.header],
      footer: Array.isArray(parsed.footer) ? parsed.footer : [...DEFAULT_SLOT_CONFIG.footer],
    };
  } catch {
    return {
      header: [...DEFAULT_SLOT_CONFIG.header],
      footer: [...DEFAULT_SLOT_CONFIG.footer],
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
  return readRawConfig();
}

export function saveSlotConfig(nextConfig) {
  const safeConfig = {
    header: [...nextConfig.header],
    footer: [...nextConfig.footer],
  };
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(safeConfig));
    window.dispatchEvent(new Event(CHANGE_EVENT));
    return { success: true };
  } catch {
    return { success: false, error: "Unable to save slot settings in this browser." };
  }
}

export function resetSlotConfig() {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
    window.dispatchEvent(new Event(CHANGE_EVENT));
    return { success: true };
  } catch {
    return { success: false, error: "Unable to reset slot settings in this browser." };
  }
}
