import { useEffect, useState } from "react";
import { supabase } from "../auth/Database.js";
const KEY="3btechhub:manager:notifications";
function read(){try{return JSON.parse(localStorage.getItem(KEY)||"[]")}catch{return[]}}
export default function Notification(){
 const [records,setRecords]=useState(read);
 useEffect(()=>{let active=true;supabase.from("app_records").select("record_id,data").eq("collection","notifications").then(({data,error})=>{if(active&&!error&&data)setRecords(data.map(row=>({...row.data,id:row.record_id}))) });return()=>{active=false}},[]);
 const [draft,setDraft]=useState({name:"",message:"",roles:"",regions:"",status:"Draft"});
 const [preview,setPreview]=useState(false);
 const [message,setMessage]=useState("");
 async function save(event){event.preventDefault();if(!draft.name.trim()||!draft.message.trim()){setMessage("Title and message are required.");return}
 const item={...draft,id:globalThis.crypto?.randomUUID?.()||String(Date.now()),createdAt:new Date().toISOString()};
 const next=[item,...records];setRecords(next);localStorage.setItem(KEY,JSON.stringify(next));const {error}=await supabase.from("app_records").upsert({collection:"notifications",record_id:item.id,data:item},{onConflict:"collection,record_id"});setDraft({name:"",message:"",roles:"",regions:"",status:"Draft"});setPreview(false);setMessage(error?"Notification saved in this browser only.":"Notification campaign saved to the shared database.");
 }
 return <main style={{padding:24,maxWidth:900,margin:"0 auto"}}><h1>Notifications</h1><p>Create notification records, preview a test message, and review notification history.</p>
 <form onSubmit={save} style={{display:"grid",gap:12,padding:18,border:"1px solid #cbd5e1",borderRadius:10,background:"var(--surface-color,#fff)"}}>
 <label>Title<input required value={draft.name} onChange={e=>setDraft({...draft,name:e.target.value})}/></label>
 <label>Message<textarea required rows="4" value={draft.message} onChange={e=>setDraft({...draft,message:e.target.value})}/></label>
 <label>Target Roles (comma-separated)<input value={draft.roles} placeholder="Owner, Admin, Member" onChange={e=>setDraft({...draft,roles:e.target.value})}/></label>
 <label>Target Regions (comma-separated)<input value={draft.regions} placeholder="Global, Bangladesh, Saudi Arabia" onChange={e=>setDraft({...draft,regions:e.target.value})}/></label>
 <label>Status<select value={draft.status} onChange={e=>setDraft({...draft,status:e.target.value})}><option>Draft</option><option>Ready to Send</option></select></label>
 <div style={{display:"flex",gap:8,flexWrap:"wrap"}}><button type="button" onClick={()=>setPreview(!preview)}> {preview?"Hide Test Preview":"Preview Test Notification"} </button><button type="submit">Save Notification</button></div>
 </form>
 {preview&&<section role="status" style={{marginTop:16,padding:16,border:"1px solid #94a3b8",borderRadius:8}}><strong>Test Preview</strong><h2>{draft.name||"Notification Title"}</h2><p>{draft.message||"Notification message preview."}</p><small>Audience: {draft.roles||"All roles"} · {draft.regions||"All regions"}</small></section>}
 <section style={{marginTop:24}}><h2>Notification History ({records.length})</h2>{records.length?<ul>{records.map(item=><li key={item.id} style={{padding:"12px 0",borderTop:"1px solid #cbd5e1"}}><strong>{item.name}</strong><p>{item.message}</p><small>{item.status} · Roles: {item.roles||"All"} · Regions: {item.regions||"All"} · {new Date(item.createdAt).toLocaleString()}</small></li>)}</ul>:<p>No notification history.</p>}</section>
 <p role="status">{message}</p><p style={{color:"#64748b",fontSize:13}}>Test preview does not deliver a notification. Live role- and region-targeted delivery requires a secure server-side notification service and recipient records.</p>
 </main>;
}
