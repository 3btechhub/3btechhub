import { useEffect, useState } from "react";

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
function load(){try{return JSON.parse(localStorage.getItem(KEY))||{mode:"light",light:LIGHT,dark:DARK}}catch{return{mode:"light",light:LIGHT,dark:DARK}}}
export default function Color(){
 const [settings,setSettings]=useState(load);
 const active=settings[settings.mode]||LIGHT;
 useEffect(()=>{
  const root=document.documentElement;
  root.dataset.colorMode=settings.mode;
  active.forEach(item=>root.style.setProperty(item.key,item.value));
 },[settings,active]);
 function update(index,value){const next={...settings,[settings.mode]:active.map((item,i)=>i===index?{...item,value}:item)};setSettings(next);localStorage.setItem(KEY,JSON.stringify(next))}
 function switchMode(mode){const next={...settings,mode};setSettings(next);localStorage.setItem(KEY,JSON.stringify(next))}
 function restore(){const next={mode:settings.mode,light:LIGHT,dark:DARK};setSettings(next);localStorage.setItem(KEY,JSON.stringify(next))}
 return <main className="color-editor" style={{padding:24,color:"var(--text-color)"}}>
  <h1>Color Mode</h1><p>Edit the existing application color tokens for Day and Night modes.</p>
  <label>Color Mode <select value={settings.mode} onChange={e=>switchMode(e.target.value)}><option value="light">Day</option><option value="dark">Night</option></select></label>
  <section style={{display:"grid",gap:14,marginTop:20,maxWidth:680}}>{active.map((item,index)=><label key={item.key} style={{display:"flex",alignItems:"center",justifyContent:"space-between",gap:16,padding:12,border:"1px solid var(--border-color)",borderRadius:8,background:"var(--surface-color)"}}><span><strong>{item.name}</strong><br/><small>{item.key}</small></span><input aria-label={item.name} type="color" value={item.value} onChange={e=>update(index,e.target.value)}/></label>)}</section>
  <button type="button" onClick={restore} style={{marginTop:20}}>Restore Default Colors</button>
 </main>
}
