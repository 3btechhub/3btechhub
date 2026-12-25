import { useEffect, useState } from "react";
import { supabase } from "../auth/Database.js";

const LIGHT=[
 {name:"Page Background",key:"--app-background",value:"#f2f4f7"},
 {name:"Surface",key:"--surface-color",value:"#ffffff"},
 {name:"Primary Text",key:"--text-color",value:"#172033"},
 {name:"Border",key:"--border-color",value:"#cbd5e1"},
 {name:"Muted Text",key:"--muted-color",value:"#64748b"}
];
const DARK=[
 {name:"Page Background",key:"--app-background",value:"#111827"},
 {name:"Surface",key:"--surface-color",value:"#1f2937"},
 {name:"Primary Text",key:"--text-color",value:"#f9fafb"},
 {name:"Border",key:"--border-color",value:"#475569"},
 {name:"Muted Text",key:"--muted-color",value:"#cbd5e1"}
];
const KEY="3btechhub:color-settings";
function normalizeSettings(value){const settings=value&&typeof value==="object"?value:{};const mode=["system","light","dark"].includes(settings.mode)?settings.mode:"system";return{mode,light:Array.isArray(settings.light)?settings.light:LIGHT,dark:Array.isArray(settings.dark)?settings.dark:DARK}}
function load(){try{return normalizeSettings(JSON.parse(localStorage.getItem(KEY)))}catch{return normalizeSettings(null)}}
export default function Color(){
 const [settings,setSettings]=useState(load);
 const [message,setMessage]=useState("");
 const [deviceDark,setDeviceDark]=useState(()=>window.matchMedia("(prefers-color-scheme: dark)").matches);
 const resolvedMode=settings.mode==="system"?(deviceDark?"dark":"light"):settings.mode;
 const active=settings[resolvedMode]||LIGHT;
 useEffect(()=>{
  const root=document.documentElement;
  root.dataset.colorMode=resolvedMode;
  active.forEach(item=>root.style.setProperty(item.key,item.value));
 },[settings,active,resolvedMode]);
 useEffect(()=>{const media=window.matchMedia("(prefers-color-scheme: dark)");const sync=()=>setDeviceDark(media.matches);media.addEventListener?.("change",sync);return()=>media.removeEventListener?.("change",sync)},[]);
 useEffect(()=>{let activeRequest=true;supabase.from("app_records").select("data").eq("collection","appearance-settings").eq("record_id","global").maybeSingle().then(({data,error})=>{if(activeRequest&&!error&&data?.data?.colors){const normalized=normalizeSettings(data.data.colors);setSettings(normalized);localStorage.setItem(KEY,JSON.stringify(normalized))}});return()=>{activeRequest=false}},[]);
 async function persist(next){
  setSettings(next);localStorage.setItem(KEY,JSON.stringify(next));
  let appearance={};try{appearance=JSON.parse(localStorage.getItem("3btechhub:appearance-settings")||"{}")}catch{}
  appearance={...appearance,colors:next};localStorage.setItem("3btechhub:appearance-settings",JSON.stringify(appearance));
  const {error}=await supabase.from("app_records").upsert({collection:"appearance-settings",record_id:"global",data:appearance},{onConflict:"collection,record_id"});
  setMessage(error?"Saved in this browser. Shared save requires Owner or Admin access.":"Color settings saved to the shared application.");
 }
 function update(index,value){const next={...settings,[resolvedMode]:active.map((item,i)=>i===index?{...item,value}:item)};persist(next)}
 function switchMode(mode){persist({...settings,mode})}
 function restore(){persist({mode:settings.mode,light:LIGHT,dark:DARK})}
 return <main className="color-editor" style={{padding:24,color:"var(--text-color)"}}>
  <h1>Color Mode</h1><p>Edit the existing application color tokens for Day and Night modes.</p>
  <label>Color Mode <select value={settings.mode} onChange={e=>switchMode(e.target.value)}><option value="system">System</option><option value="light">Light</option><option value="dark">Dark</option></select></label>
  <section style={{display:"grid",gap:14,marginTop:20,maxWidth:680}}>{active.map((item,index)=><label key={item.key} style={{display:"flex",alignItems:"center",justifyContent:"space-between",gap:16,padding:12,border:"1px solid var(--border-color)",borderRadius:8,background:"var(--surface-color)"}}><span><strong>{item.name}</strong><br/><small>{item.key}</small><br/><code>{item.value}</code></span><input aria-label={item.name} type="color" value={item.value} onChange={e=>update(index,e.target.value)}/></label>)}</section>
  <button type="button" onClick={restore} style={{marginTop:20}}>Restore Default Colors</button><p role="status">{message}</p>
 </main>
}
