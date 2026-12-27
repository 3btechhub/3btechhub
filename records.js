/* Application record loading with local fallback and Supabase synchronization. */
export function createRecordRepository({ get, set, api, STATIC }) {
  async function records(k){let a=get("manager:"+k,[]);try{const d=await api("/rest/v1/app_records?select=record_id,data&collection=eq."+encodeURIComponent(k));if(d&&d.length){a=d.map(x=>Object.assign({},x.data,{id:x.record_id})) ;set("manager:"+k,a)}}catch(e){}if(!a.length&&STATIC[k]){a=STATIC[k].map((x,i)=>Object.assign({},x,{id:"static-"+k+"-"+i,isStaticRecord:true}));set("manager:"+k,a)}return a}
  return records;
}
