/* 3B TECH HUB — Supabase browser client
 * Only the public publishable key belongs in a browser application.
 * Never place a service_role or secret key in this file.
 */
(() => {
  "use strict";
  const SUPABASE_URL = "https://sburxeuxkrilbfppxylm.supabase.co";
  const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_lqGGahZ0ST267jqsI3Zelg_477szacT";

  if (!window.supabase || typeof window.supabase.createClient !== "function") {
    window.supabaseClientError = "Supabase JavaScript library failed to load.";
    return;
  }

  try {
    window.supabaseClient = window.supabase.createClient(
      SUPABASE_URL,
      SUPABASE_PUBLISHABLE_KEY,
      {
        auth: {
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: true
        }
      }
    );
  } catch (error) {
    window.supabaseClientError = error?.message || "Supabase client initialization failed.";
  }
})();
