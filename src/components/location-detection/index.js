import { supabase } from "../../database/client.js";

const timezoneRegions = {
  "Asia/Riyadh": { region: "Saudi Arabia", slug: "saudi-arabia" },
  "Asia/Dhaka": { region: "Bangladesh", slug: "bangladesh" }
};

function resolveTimezoneRegion() {
  try {
    const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const match = timezoneRegions[timezone];
    if (match) return { ...match, source: "browser-timezone-fallback" };
  } catch {
    // Keep the safe Global fallback when timezone detection is unavailable.
  }
  return { region: "Global", slug: "global", source: "fallback" };
}

export async function detectRegion() {
  if (supabase) {
    const { data, error } = await supabase.functions.invoke("region-detection");
    if (!error && data?.slug && data.slug !== "global") return data;
  }

  // Supabase Edge requests do not always carry a visitor-country header.
  // Use a supported local timezone as a fallback instead of silently treating
  // Bangladesh or Saudi Arabia visitors as Global and hiding their content.
  return resolveTimezoneRegion();
}
