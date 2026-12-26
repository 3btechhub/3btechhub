/* Supabase REST/Auth API transport with a finite request timeout. */
export function createApi({ BASE, KEY, getSession }) {
  async function api(path,opt){
    opt=opt||{};
    const controller=new AbortController();
    const timer=setTimeout(()=>controller.abort(),12000);
    try {
      const r=await fetch(BASE+path,{
        method:opt.method||"GET",
        headers:{
          apikey:KEY,
          Authorization:"Bearer "+(getSession()?.access_token||KEY),
          "Content-Type":"application/json",
          Prefer:opt.prefer||""
        },
        body:opt.body?JSON.stringify(opt.body):undefined,
        signal:opt.signal||controller.signal
      });
      const d=await r.json().catch(()=>null);
      if(!r.ok) throw Error(d&&(d.message||d.msg)||"Request failed");
      return d;
    } finally {
      clearTimeout(timer);
    }
  }
  return api;
}
