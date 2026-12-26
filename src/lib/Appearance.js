import { supabase } from "../auth/Database.js";

const root = document.documentElement;
const COLOR_KEY = "3btechhub:color-settings";
const colorMedia = window.matchMedia("(prefers-color-scheme: dark)");

const LIGHT_DEFAULTS = [
  { key: "--app-background", value: "#f2f4f7" },
  { key: "--surface-color", value: "#ffffff" },
  { key: "--text-color", value: "#172033" },
  { key: "--border-color", value: "#cbd5e1" },
  { key: "--muted-color", value: "#64748b" },
  { key: "--icon-color", value: "#52627a" },
  { key: "--icon-active-color", value: "#365f9d" },
  { key: "--icon-disabled-color", value: "#a3adbb" },
];
const DARK_DEFAULTS = [
  { key: "--app-background", value: "#111827" },
  { key: "--surface-color", value: "#1f2937" },
  { key: "--text-color", value: "#f9fafb" },
  { key: "--border-color", value: "#475569" },
  { key: "--muted-color", value: "#cbd5e1" },
  { key: "--icon-color", value: "#b6c4d8" },
  { key: "--icon-active-color", value: "#9bbcff" },
  { key: "--icon-disabled-color", value: "#64748b" },
];

function normalizeColors(value) {
  const saved = value && typeof value === "object" ? value : {};
  return {
    mode: ["system", "light", "dark"].includes(saved.mode) ? saved.mode : "system",
    light: Array.isArray(saved.light) ? saved.light : LIGHT_DEFAULTS,
    dark: Array.isArray(saved.dark) ? saved.dark : DARK_DEFAULTS,
  };
}

function applyColors(value) {
  const colors = normalizeColors(value);
  const resolved = colors.mode === "system"
    ? (colorMedia.matches ? "dark" : "light")
    : colors.mode;
  root.dataset.colorMode = resolved;
  root.style.colorScheme = resolved;
  (colors[resolved] || (resolved === "dark" ? DARK_DEFAULTS : LIGHT_DEFAULTS))
    .forEach((token) => root.style.setProperty(token.key, token.value));
}

colorMedia.addEventListener?.("change", () => {
  try {
    applyColors(JSON.parse(localStorage.getItem(COLOR_KEY) || "null"));
  } catch {
    applyColors(null);
  }
});

function apply(settings) {
  if (settings.theme) {
    root.dataset.theme = String(settings.theme).toLowerCase();
    localStorage.setItem("3btechhub:active-theme", settings.theme);
  }

  if (settings.colors) {
    const colors = normalizeColors(settings.colors);
    localStorage.setItem(COLOR_KEY, JSON.stringify(colors));
    applyColors(colors);
  }

  localStorage.setItem("3btechhub:appearance-settings", JSON.stringify(settings));
}

// Apply saved settings immediately. Missing or invalid settings resolve to System.
try {
  const theme = localStorage.getItem("3btechhub:active-theme") || "Classic";
  root.dataset.theme = theme.toLowerCase();
  applyColors(JSON.parse(localStorage.getItem(COLOR_KEY) || "null"));
} catch {
  applyColors(null);
}

let startupFinished = false;
const remoteAppearance = supabase
  .from("app_records")
  .select("data")
  .eq("collection", "appearance-settings")
  .eq("record_id", "global")
  .maybeSingle()
  .then(({ data, error }) => {
    if (!startupFinished && !error && data) apply(data.data || {});
  })
  .catch(() => {});

const startupTimeout = new Promise((resolve) => {
  setTimeout(() => {
    startupFinished = true;
    resolve();
  }, 1200);
});

export const appearanceReady = Promise.race([
  remoteAppearance.then(() => {
    startupFinished = true;
  }),
  startupTimeout,
]);
