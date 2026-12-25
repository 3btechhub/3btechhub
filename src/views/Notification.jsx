import { useEffect, useState } from "react";
import { supabase } from "../auth/Database.js";
export default function Notification(){
 const [records,setRecords]=useState([]),[roles,setRoles]=useState(["Owner","Admin","Member","Visitor"]),[regions,setRegions]=useState([{name:"Global"},{name:"Bangladesh"},{name:"Saudi Arabia"}]);
 const [draft,setDraft]=useState({title:"",message:"",roles:["Owner","Admin","Member","Visitor"],regions:["Global"]}),[preview,setPreview]=useState(null),[busy,setBusy]=useState(false),[status,setStatus]=useState("");
 async function load(){const {data,error}=await supabase.from("notifications").select("id,title,message,target_roles,target_regions,created_at").order("created_at",{ascending:false}).limit(100);if(!error)setRecords(data||[])}
 useEffect(()=>{load();Promise.all([
  supabase.from("app_records").select("data").eq("collection","roles"),
  supabase.from("app_records").select("data").eq("collection","regions")
 ]).then(([roleResult,regionResult])=>{
  if(!roleResult.error&&roleResult.data){const custom=roleResult.data.map(row=>row.data?.name).filter(Boolean);setRoles([...new Set(["Owner","Admin","Member","Visitor",...custom])])}
  if(!regionResult.error&&regionResult.data?.length)setRegions(regionResult.data.map(row=>row.data))
 })},[]);
 function selectValues(event){return Array.from(event.target.selectedOptions).map(option=>option.value)}
 async function test(){setBusy(true);setStatus("");const {data,error}=await supabase.functions.invoke("admin-operations",{body:{action:"test-notification",title:draft.title,message:draft.message,roles:draft.roles,regions:draft.regions}});if(error||data?.error){setStatus(data?.error||error.message);setPreview(null)}else setPreview(data);setBusy(false)}
 async function send(event){event.preventDefault();setBusy(true);setStatus("");const {data,error}=await supabase.functions.invoke("admin-operations",{body:{action:"send-notification",title:draft.title,message:draft.message,roles:draft.roles,regions:draft.regions}});if(error||data?.error)setStatus(data?.error||error.message);else{setStatus(`Notification delivered to ${data.recipientCount} matching accounts.`);setDraft({title:"",message:"",roles:["Owner","Admin","Member","Visitor"],regions:["Global"]});setPreview(null);await load()}setBusy(false)}
 return <main style={{padding:24,maxWidth:900,margin:"0 auto"}}><h1>Notifications</h1><p>Create role- and region-targeted notifications, test the audience, and review delivery history.</p>
 <form onSubmit={send} style={{display:"grid",gap:12,padding:18,border:"1px solid #cbd5e1",borderRadius:10,background:"var(--surface-color,#fff)"}}>
 <label>Title<input required value={draft.title} onChange={e=>setDraft({...draft,title:e.target.value})}/></label>
 <label>Message<textarea required rows="4" value={draft.message} onChange={e=>setDraft({...draft,message:e.target.value})}/></label>
 <label>Target Roles (select multiple)<select multiple value={draft.roles} onChange={e=>setDraft({...draft,roles:selectValues(e)})}>{roles.map(value=><option key={value}>{value}</option>)}</select></label>
 <label>Target Regions (select multiple)<select multiple value={draft.regions} onChange={e=>setDraft({...draft,regions:selectValues(e)})}>{regions.map(item=><option key={item.name}>{item.name}</option>)}</select></label>
 <div style={{display:"flex",gap:8,flexWrap:"wrap"}}><button type="button" disabled={busy} onClick={test}>Test Notification</button><button type="submit" disabled={busy}>{busy?"Processing...":"Send Notification"}</button></div>
 </form>
 {preview&&<section role="status" style={{marginTop:16,padding:16,border:"1px solid #94a3b8",borderRadius:8}}><strong>Test Preview</strong><h2>{preview.title}</h2><p>{preview.message}</p><p>Matching accounts: {preview.recipientCount}</p><small>Roles: {preview.roles.join(", ")} · Regions: {preview.regions.join(", ")}</small></section>}
 <p role="status">{status}</p>
 <section style={{marginTop:24}}><h2>Notification History ({records.length})</h2>{records.length?<ul>{records.map(item=><li key={item.id} style={{padding:"12px 0",borderTop:"1px solid #cbd5e1"}}><strong>{item.title}</strong><p>{item.message}</p><small>Roles: {item.target_roles.join(", ")} · Regions: {item.target_regions.join(", ")} · {new Date(item.created_at).toLocaleString()}</small></li>)}</ul>:<p>No notification history.</p>}</section>
 </main>;
}
