import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.120.0/+esm';

const SUPABASE_URL = 'https://sburxeuxkrilbfppxylm.supabase.co';
const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_lqGGahZ0ST267jqsI3Zelg_477szacT';
const validRegions = new Set(['GLOBAL','BD','SA']);
let region = localStorage.getItem('3b-region') || 'GLOBAL';
if (!validRegions.has(region)) region = 'GLOBAL';

export let supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
  global: { headers: { 'x-app-region': region } }
});

export function setClientRegion(nextRegion) {
  if (!validRegions.has(nextRegion)) return;
  region = nextRegion;
  localStorage.setItem('3b-region', region);
  supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
    auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
    global: { headers: { 'x-app-region': region } }
  });
}
export function getClientRegion() { return region; }
