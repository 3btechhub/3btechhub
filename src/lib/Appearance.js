import { supabase } from "../auth/Database.js";

const root = document.documentElement;

function apply(settings) {
  if (settings.theme) {
    root.dataset.theme = String(settings.theme).toLowerCase();
    localStorage.setItem("3btechhub:active-theme", settings.theme);
  }

  if (settings.colors) {
    localStorage.setItem("3btechhub:color-settings", JSON.stringify(settings.colors));
    root.dataset.colorMode = settings.colors.mode || "light";
    (settings.colors[settings.colors.mode] || []).forEach((token) => {
      root.style.setProperty(token.key, token.value);
    });
  }

  localStorage.setItem("3btechhub:appearance-settings", JSON.stringify(settings));
}

// Apply the last locally saved appearance synchronously, before React renders.
try {
  const theme = localStorage.getItem("3btechhub:active-theme") || "Classic";
  root.dataset.theme = theme.toLowerCase();

  const saved = JSON.parse(localStorage.getItem("3btechhub:color-settings") || "null");
  if (saved) {
    root.dataset.colorMode = saved.mode || "light";
    (saved[saved.mode] || []).forEach((token) => {
      root.style.setProperty(token.key, token.value);
    });
  }
} catch {
  // The app can continue with its default appearance.
}

// Wait briefly for the shared appearance before mounting the UI. If the
// network is slow, keep the local appearance and do not apply a late change.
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
