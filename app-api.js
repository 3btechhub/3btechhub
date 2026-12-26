/* Supabase REST/Auth API transport. */
export function createApi({ BASE, KEY, getSession }) {
  async function api(path,opt){opt=opt||{};const r=await fetch(BASE+path,{method:opt.method||"GET",headers:{apikey:KEY,Authorization:"Bearer "+(getSession()?.access_token||KEY),"Content-Type":"application/json",Prefer:opt.prefer||""},body:opt.body?JSON.stringify(opt.body):undefined});const d=await r.json().catch(()=>null);if(!r.ok)throw Error(d&& (d.message||d.msg)||"Request failed");return d}
  return api;
}
