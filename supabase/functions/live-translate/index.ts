import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const allowed = new Set(["en", "bn", "ar"]);
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), {
  status, headers: { ...corsHeaders, "Content-Type": "application/json" },
});

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);
  try {
    const { sourceText, sourceLanguage = "en", targetLanguage } = await req.json();
    if (typeof sourceText !== "string" || !sourceText.trim() || sourceText.length > 500 ||
        !allowed.has(sourceLanguage) || !allowed.has(targetLanguage) || sourceLanguage === targetLanguage) {
      return json({ error: "Invalid translation request" }, 400);
    }
    const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, {
      auth: { persistSession: false },
    });
    const { data: cached, error: cacheError } = await db.from("translation_dictionary")
      .select("translated_text").eq("source_language", sourceLanguage)
      .eq("target_language", targetLanguage).eq("source_text", sourceText).maybeSingle();
    if (cacheError) throw cacheError;
    if (cached?.translated_text) return json({ translatedText: cached.translated_text, cached: true });

    const rawIp = req.headers.get("cf-connecting-ip") ||
      req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
    const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(rawIp));
    const ipHash = Array.from(new Uint8Array(digest)).map((b) => b.toString(16).padStart(2, "0")).join("");
    const { data: allowedByQuota, error: quotaError } = await db.rpc("consume_translation_quota", {
      p_ip_hash: ipHash, p_characters: sourceText.length,
    });
    if (quotaError) throw quotaError;
    if (!allowedByQuota) return json({ error: "Daily translation limit reached" }, 429);

    const endpoint = new URL("https://api.mymemory.translated.net/get");
    endpoint.searchParams.set("q", sourceText);
    endpoint.searchParams.set("langpair", sourceLanguage + "|" + targetLanguage);
    const response = await fetch(endpoint.toString(), { headers: { "Accept": "application/json" } });
    if (!response.ok) return json({ error: "Translation provider unavailable", status: response.status }, 502);
    const payload = await response.json();
    const translatedText = payload?.responseData?.translatedText;
    if (Number(payload?.responseStatus) !== 200 || typeof translatedText !== "string" ||
        !translatedText.trim() || translatedText.trim().toLowerCase() === sourceText.trim().toLowerCase()) {
      return json({ error: payload?.responseDetails || "No valid translation returned" }, 502);
    }
    const { error: insertError } = await db.from("translation_dictionary").upsert({
      source_language: sourceLanguage, target_language: targetLanguage, source_text: sourceText,
      translated_text: translatedText.trim(), provider: "mymemory", updated_at: new Date().toISOString(),
    }, { onConflict: "source_language,target_language,source_text" });
    if (insertError) throw insertError;
    return json({ translatedText: translatedText.trim(), cached: false });
  } catch (error) {
    console.error("translation-dictionary error:", error);
    return json({ error: "Translation request failed" }, 500);
  }
});