import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import "./Navigation-Menu.css";
import { navigate } from "../lib/Route.js";
import { useAuth } from "../auth/Auth.jsx";
import { supabase } from "../auth/Database.js";
import { PAGES, VIEW_RECORDS } from "../data/Pages.js";
import { applyLanguage, defaultLanguageForRegion } from "../lib/Localization.js";

const NAVIGATION_MENU_EVENT = "3btechhub:navigation-menu-toggle";
const NAVIGATION_STATE_EVENT = "3btechhub:navigation-menu-state";
const DEFAULT_REGIONS = ["Global", "Bangladesh", "Saudi Arabia"];
const DEFAULT_LANGUAGES = ["English", "Bengali", "Arabic"];
const DEFAULT_THEMES = ["Classic", "Modern", "Future"];
const LIGHT_COLORS = [
  { key: "--app-background", value: "#f2f4f7" },
  { key: "--surface-color", value: "#ffffff" },
  { key: "--text-color", value: "#172033" },
  { key: "--border-color", value: "#cbd5e1" },
  { key: "--muted-color", value: "#64748b" },
];
const DARK_COLORS = [
  { key: "--app-background", value: "#111827" },
  { key: "--surface-color", value: "#1f2937" },
  { key: "--text-color", value: "#f9fafb" },
  { key: "--border-color", value: "#475569" },
  { key: "--muted-color", value: "#cbd5e1" },
];

function readNames(key, defaults) {
  try {
    const records = JSON.parse(localStorage.getItem(`3btechhub:manager:${key}`) || "[]");
    return records.length ? records.map((item) => item.name).filter(Boolean) : defaults;
  } catch {
    return defaults;
  }
}

function readColors() {
  try {
    const saved = JSON.parse(localStorage.getItem("3btechhub:color-settings")) || {};
    return {
      mode: ["system", "light", "dark"].includes(saved.mode) ? saved.mode : "system",
      light: Array.isArray(saved.light) ? saved.light : LIGHT_COLORS,
      dark: Array.isArray(saved.dark) ? saved.dark : DARK_COLORS,
    };
  } catch {
    return { mode: "system", light: LIGHT_COLORS, dark: DARK_COLORS };
  }
}

export default function NavigationMenu({ children, className = "", style = {}, label = "Navigation menu", ...props }) {
  const [isOpen, setIsOpen] = useState(false);
  const [revision, setRevision] = useState(0);
  const [activeRegion, setActiveRegion] = useState(() => localStorage.getItem("3btechhub:active-region") || "Global");
  const [activeLanguage, setActiveLanguage] = useState(() => localStorage.getItem("3btechhub:active-language") || "English");
  const [activeTheme, setActiveTheme] = useState(() => localStorage.getItem("3btechhub:active-theme") || "Classic");
  const [colorMode, setColorMode] = useState(() => getResolvedColorMode(readColors()));
  const [regions, setRegions] = useState(() => readNames("regions", DEFAULT_REGIONS));
  const [languages, setLanguages] = useState(() => readNames("languages", DEFAULT_LANGUAGES));
  const [themes, setThemes] = useState(() => readNames("themes", DEFAULT_THEMES));
  const [referenceMessage, setReferenceMessage] = useState("");
  const menuRef = useRef(null);
  const { user, role } = useAuth();
  const navItems = (() => { try { return JSON.parse(localStorage.getItem("3btechhub:manager:navigation-items") || "[]"); } catch { return []; } })();

  const isVisible = (destination) => {
    const item = navItems.find((entry) => entry.destination === destination);
    if (!item) return true;
    if (item.visibility === "Hidden") return false;
    if (item.roles && !item.roles.split(",").map((value) => value.trim()).includes(role)) return false;
    if (item.regions && !item.regions.split(",").map((value) => value.trim()).includes(activeRegion)) return false;
    return true;
  };

  async function loadReferenceOptions() {
    const collections = [
      ["regions", setRegions, DEFAULT_REGIONS],
      ["languages", setLanguages, DEFAULT_LANGUAGES],
      ["themes", setThemes, DEFAULT_THEMES],
    ];
    await Promise.all(collections.map(async ([collection, setter, defaults]) => {
      const { data, error } = await supabase.from("app_records").select("record_id,data").eq("collection", collection);
      if (!error && data?.length) {
        const records = data.map((row) => ({ ...row.data, id: row.record_id }));
        localStorage.setItem(`3btechhub:manager:${collection}`, JSON.stringify(records));
        setter(records.map((item) => item.name).filter(Boolean));
      } else {
        setter(readNames(collection, defaults));
      }
    }));
    setRevision((value) => value + 1);
  }

  async function saveAppearance(next) {
    localStorage.setItem("3btechhub:appearance-settings", JSON.stringify(next));
    const { error } = await supabase.from("app_records").upsert(
      { collection: "appearance-settings", record_id: "global", data: next },
      { onConflict: "collection,record_id" }
    );
    if (error) setReferenceMessage("Saved in this browser; shared settings could not be updated.");
    else setReferenceMessage("Reference settings updated.");
  }

  async function chooseRegion(value) {
    const nextLanguage = defaultLanguageForRegion(value);
    setActiveRegion(value);
    setActiveLanguage(nextLanguage);
    localStorage.setItem("3btechhub:active-region", value);
    applyLanguage(nextLanguage);
    setReferenceMessage("Region updated.");
    if (user) {
      const { error } = await supabase.from("user_preferences")
        .upsert({ user_id: user.id, region: value, language: nextLanguage, updated_at: new Date().toISOString() }, { onConflict: "user_id" });
      if (error) setReferenceMessage("Region saved in this browser; account sync failed.");
    }
    setRevision((current) => current + 1);
  }

  async function chooseLanguage(value) {
    setActiveLanguage(value);
    applyLanguage(value);
    localStorage.setItem("3btechhub:active-language", value);
    setReferenceMessage("Language updated.");
    if (user) {
      const { error } = await supabase.from("user_preferences")
        .upsert({ user_id: user.id, region: activeRegion, language: value, updated_at: new Date().toISOString() }, { onConflict: "user_id" });
      if (error) setReferenceMessage("Language saved in this browser; account sync failed.");
    }
  }

  async function chooseTheme(value) {
    setActiveTheme(value);
    localStorage.setItem("3btechhub:active-theme", value);
    document.documentElement.dataset.theme = value.toLowerCase();
    let appearance = {};
    try { appearance = JSON.parse(localStorage.getItem("3btechhub:appearance-settings") || "{}"); } catch {}
    await saveAppearance({ ...appearance, theme: value });
  }

  async function chooseColorMode(mode) {
    const current = readColors();
    const next = { ...current, mode };
    setColorMode(mode);
    setColorModeOnDocument(next);
    localStorage.setItem("3btechhub:color-settings", JSON.stringify(next));
    let appearance = {};
    try { appearance = JSON.parse(localStorage.getItem("3btechhub:appearance-settings") || "{}"); } catch {}
    await saveAppearance({ ...appearance, colors: next });
  }

  useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const sync = () => setColorMode(getResolvedColorMode(readColors()));
    media.addEventListener?.("change", sync);
    window.addEventListener("storage", sync);
    return () => { media.removeEventListener?.("change", sync); window.removeEventListener("storage", sync); };
  }, []);

  useEffect(() => {
    window.dispatchEvent(new CustomEvent(NAVIGATION_STATE_EVENT, { detail: { open: isOpen } }));
  }, [isOpen]);

  useEffect(() => {
    const toggleMenu = () => setIsOpen((open) => !open);
    const syncLocalization = (event) => {
      if (event.detail?.language) setActiveLanguage(event.detail.language);
      if (event.detail?.region) setActiveRegion(event.detail.region);
    };
    const handlePointerDown = (event) => {
      if (event.target.closest?.("[data-navigation-trigger]")) return;
      if (!menuRef.current?.contains(event.target)) setIsOpen(false);
    };
    const handleKeyDown = (event) => { if (event.key === "Escape") setIsOpen(false); };
    const refresh = () => {
      supabase.from("app_records").select("record_id,data").eq("collection", "navigation-items").then(({ data, error }) => {
        if (!error && data) {
          localStorage.setItem("3btechhub:manager:navigation-items", JSON.stringify(data.map((row) => ({ ...row.data, id: row.record_id }))));
          setRevision((value) => value + 1);
        }
      });
      loadReferenceOptions();
    };
    refresh();
    window.addEventListener("3btechhub:management-change", refresh);
    window.addEventListener("storage", refresh);
    window.addEventListener(NAVIGATION_MENU_EVENT, toggleMenu);
    window.addEventListener("3btechhub:localization-change", syncLocalization);
    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("3btechhub:management-change", refresh);
      window.removeEventListener("storage", refresh);
      window.removeEventListener(NAVIGATION_MENU_EVENT, toggleMenu);
      window.removeEventListener("3btechhub:localization-change", syncLocalization);
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  useEffect(() => {
    if (!user) return;
    supabase.from("user_preferences").select("region,language").eq("user_id", user.id).maybeSingle()
      .then(({ data }) => {
        if (data?.region) {
          setActiveRegion(data.region);
          localStorage.setItem("3btechhub:active-region", data.region);
        }
        const language = data?.language || (data?.region ? defaultLanguageForRegion(data.region) : null);
        if (language) {
          setActiveLanguage(language);
          applyLanguage(language);
          localStorage.setItem("3btechhub:active-language", language);
        }
      });
  }, [user?.id]);

  if (!isOpen || typeof document === "undefined") return null;

  return createPortal(<nav ref={menuRef} className={`navigation-menu ${className}`.trim()} data-nav-revision={revision} aria-label={label} {...props} style={style}>
    {children ?? <div className="navigation-menu-content">
      <section className="navigation-menu-group" aria-labelledby="navigation-pages-heading"><h2 id="navigation-pages-heading">Pages</h2>
        {PAGES.filter((page) => isVisible(page.url.replace(/^#/, ""))).map((page) => <button className="navigation-menu-link" key={page.id} type="button" onClick={() => { setIsOpen(false); navigate(page.url.replace(/^#/, "")); }}>{page.name}</button>)}
      </section>
      <section className="navigation-menu-group" aria-labelledby="navigation-views-heading"><h2 id="navigation-views-heading">Views</h2>
        {VIEW_RECORDS.filter((view) => isVisible(view.path)).map((view) => <button className="navigation-menu-link" key={view.id} type="button" onClick={() => { setIsOpen(false); navigate(view.path); }}>{view.name}</button>)}
      </section>
      <section className="navigation-menu-group navigation-menu-reference" aria-labelledby="navigation-reference-heading">
        <h2 id="navigation-reference-heading">Reference</h2>
        <InlineDropdown label="Region" value={activeRegion} options={regions} onChange={chooseRegion} />
        <InlineDropdown label="Language" value={activeLanguage} options={languages} onChange={chooseLanguage} />
        <InlineDropdown label="Theme" value={activeTheme} options={themes} onChange={chooseTheme} />
        <InlineDropdown label="Color" value={colorMode} options={["system", "light", "dark"]} optionLabels={{ system: "System", light: "Light", dark: "Dark" }} onChange={chooseColorMode} />
        <p className="navigation-menu-status" role="status" aria-live="polite">{referenceMessage}</p>
      </section>
    </div>}
  </nav>, document.body);
}

function InlineDropdown({ label, value, options, onChange, optionLabels = {} }) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef(null);

  useEffect(() => {
    const handlePointerDown = (event) => {
      if (!rootRef.current?.contains(event.target)) setOpen(false);
    };
    const handleKeyDown = (event) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  return <div className={`navigation-menu-control navigation-menu-inline-dropdown${open ? " is-open" : ""}`} ref={rootRef}>
    <span className="navigation-menu-control-label">{label}</span>
    <div className="navigation-menu-dropdown">
      <button className="navigation-menu-dropdown-trigger" type="button" aria-haspopup="listbox" aria-expanded={open} onClick={() => setOpen((current) => !current)}>
        <span>{optionLabels[value] || value}</span><span className="navigation-menu-dropdown-chevron" aria-hidden="true">{open ? "▴" : "▾"}</span>
      </button>
      {open && <div className="navigation-menu-dropdown-options" role="listbox" aria-label={label}>
        {options.map((option) => <button key={option} type="button" role="option" aria-selected={value === option} className={`navigation-menu-dropdown-option${value === option ? " is-selected" : ""}`} onClick={() => { onChange(option); setOpen(false); }}>
          <span>{optionLabels[option] || option}</span>{value === option && <span aria-hidden="true">✓</span>}
        </button>)}
      </div>}
    </div>
  </div>;
}

function getResolvedColorMode(settings) {
  return settings.mode === "system"
    ? (window.matchMedia?.("(prefers-color-scheme: dark)").matches ? "dark" : "light")
    : settings.mode;
}

function setColorModeOnDocument(settings) {
  const root = document.documentElement;
  const resolved = getResolvedColorMode(settings);
  root.dataset.colorMode = resolved;
  (settings[resolved] || (resolved === "dark" ? DARK_COLORS : LIGHT_COLORS))
    .forEach((token) => root.style.setProperty(token.key, token.value));
}
