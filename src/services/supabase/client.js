import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.120.0/+esm';

const SUPABASE_URL = 'https://sburxeuxkrilbfppxylm.supabase.co';
const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_lqGGahZ0ST267jqsI3Zelg_477szacT';
const validRegion = value => /^[A-Z0-9_-]{2,16}$/.test(String(value||''));
let region = localStorage.getItem('3b-region') || 'GLOBAL';
if (!validRegion(region)) region = 'GLOBAL';

export let supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
  global: { headers: { 'x-app-region': region } }
});

export function setClientRegion(nextRegion) {
  if (!validRegion(nextRegion)) return;
  region = nextRegion;
  localStorage.setItem('3b-region', region);
  supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
    auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
    global: { headers: { 'x-app-region': region } }
  });
}
export function getClientRegion() { return region; }
