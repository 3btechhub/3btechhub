import { createClient } from "https://esm.sh/@supabase/supabase-js@2.120.0";
import { APP_CONFIG } from "./config.js";

export const supabase = createClient(
  APP_CONFIG.supabaseUrl,
  APP_CONFIG.supabasePublishableKey,
  {
    auth: {
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: true
    }
  }
);