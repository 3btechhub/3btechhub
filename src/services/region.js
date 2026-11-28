import { useEffect, useState, useCallback } from "react";
import { detectRegion } from "../components/location-detection/index.js";
import { supabase } from "../database/client.js";

const STORAGE_KEY = "3b-tech-hub-region";

function readSavedRegion() {
  try { return window.localStorage.getItem(STORAGE_KEY); }
  catch { return null; }
}

export function useRegion() {
  const [region, setRegionState] = useState({ region: "Global", slug: "global", source: "loading" });
  const [loading, setLoading] = useState(true);

  const setRegion = useCallback((next) => {
    if (!next?.slug) return;
    const value = { region: next.region, slug: next.slug, source: "manual" };
    try { window.localStorage.setItem(STORAGE_KEY, next.slug); } catch {}
    setRegionState(value);
    window.dispatchEvent(new CustomEvent("3b-region-change", { detail: value }));
  }, []);

  useEffect(() => {
    let active = true;
    const applyManual = (event) => {
      const savedSlug = event?.detail?.slug || readSavedRegion();
      if (!savedSlug) return;
      const savedName = event?.detail?.region || savedSlug;
      if (active) setRegionState({ region: savedName, slug: savedSlug, source: "manual" });
    };
    window.addEventListener("3b-region-change", applyManual);
    async function resolve() {
      const detected = await detectRegion();
      let result = detected;
      if (supabase) {
        const { data: auth } = await supabase.auth.getUser();
        if (auth?.user) {
          const { data } = await supabase.from("profiles")
            .select("region:regions(name,slug)")
            .eq("id", auth.user.id).maybeSingle();
          if (data?.region?.slug) result = { region: data.region.name, slug: data.region.slug, source: "profile" };
        }
      }
      const savedSlug = readSavedRegion();
      if (savedSlug) {
        const { data: saved } = await supabase.from("regions").select("name,slug").eq("slug", savedSlug).maybeSingle();
        if (saved?.slug) result = { region: saved.name, slug: saved.slug, source: "manual" };
      }
      if (active) { setRegionState(result); setLoading(false); }
    }
    resolve().catch(() => {
      if (active) {
        const savedSlug = readSavedRegion();
        setRegionState(savedSlug
          ? { region: savedSlug, slug: savedSlug, source: "manual" }
          : { region: "Global", slug: "global", source: "fallback" });
        setLoading(false);
      }
    });
    return () => { active = false; window.removeEventListener("3b-region-change", applyManual); };
  }, []);

  return { ...region, loading, setRegion };
}
