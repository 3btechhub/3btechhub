import { createClient } from "@supabase/supabase-js";

// These are public browser credentials (project URL + publishable key), not service-role secrets.
// Environment variables can override them for another deployment or local setup.
const supabaseUrl =
  import.meta.env.VITE_SUPABASE_URL || "https://sburxeuxkrilbfppxylm.supabase.co";
const supabasePublishableKey =
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || "sb_publishable_lqGGahZ0ST267jqsI3Zelg_477szacT";

export const supabase = createClient(supabaseUrl, supabasePublishableKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true,
  },
});
