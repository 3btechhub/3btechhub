import { useEffect, useState } from "react";
import { supabase } from "../auth/Database.js";
import { useAuth } from "../auth/Auth.jsx";
export default function User(){
 const [users,setUsers]=useState([]),[availableRoles,setAvailableRoles]=useState(["Admin","Member","Visitor"]),[email,setEmail]=useState(""),[name,setName]=useState(""),[role,setRole]=useState("Member"),[busy,setBusy]=useState(false),[message,setMessage]=useState("");
 const {role:actorRole}=useAuth();
 async function load(){const {data,error}=await supabase.from("user_roles").select("user_id,role,created_at").order("created_at",{ascending:false});if(error){setMessage(error.message);return}setUsers(data||[])}
 useEffect(()=>{load();supabase.from("app_records").select("data").eq("collection","roles").then(({data,error})=>{if(!error&&data){const custom=(data||[]).map(row=>row.data?.name).filter(Boolean);setAvailableRoles([...new Set(["Admin","Member","Visitor",...(actorRole==="Owner"?["Owner"]:[]),...custom])])}})},[actorRole]);
 async function invite(event){event.preventDefault();setBusy(true);setMessage("");const {data,error}=await supabase.functions.invoke("admin-operations",{body:{action:"create-user",email,name,displayName:name,role}});if(error||data?.error)setMessage(data?.error||error.message);else{setMessage(`Invitation sent to ${data.email}. Assigned role: ${data.role}.`);setEmail("");setName("");await load()}setBusy(false)}
 async function changeRole(item,nextRole){const {error}=await supabase.from("user_roles").update({role:nextRole,updated_at:new Date().toISOString()}).eq("user_id",item.user_id);setMessage(error?error.message:"User role updated.");if(!error)await load()}
 async function remove(item){if(item.role==="Owner"){setMessage("Owner access cannot be removed here.");return}if(!window.confirm("Remove this user's role record?"))return;const {error}=await supabase.from("user_roles").delete().eq("user_id",item.user_id);setMessage(error?error.message:"User role removed.");if(!error)await load()}
 return <main style={{padding:24,maxWidth:900,margin:"0 auto"}}><h1>Users</h1><p>Invite a new user by email and assign an application role. The invitation is sent through Supabase Auth.</p>
 <form onSubmit={invite} style={{display:"grid",gap:12,padding:18,border:"1px solid #cbd5e1",borderRadius:10,background:"var(--surface-color,#fff)"}}>
 <label>Name<input required value={name} onChange={e=>setName(e.target.value)}/></label><label>Email<input type="email" required value={email} onChange={e=>setEmail(e.target.value)}/></label>
 <label>Role<select value={role} onChange={e=>setRole(e.target.value)}>{availableRoles.map(x=><option key={x}>{x}</option>)}</select></label>
 <button type="submit" disabled={busy}>{busy?"Sending Invitation...":"Invite User"}</button></form>
 <section style={{marginTop:24}}><h2>Role Assignments ({users.length})</h2>{users.length?<ul>{users.map(item=><li key={item.user_id} style={{padding:12,borderTop:"1px solid #cbd5e1"}}><strong>{item.role}</strong><p>{item.user_id}</p><small>{new Date(item.created_at).toLocaleString()}</small>{item.role!=="Owner"&&<><select aria-label="Change user role" value={item.role} onChange={e=>changeRole(item,e.target.value)}>{availableRoles.filter(value=>value!=="Owner"||actorRole==="Owner").map(value=><option key={value}>{value}</option>)}</select><button type="button" onClick={()=>remove(item)} style={{marginLeft:12}}>Remove Role</button></> }</li>)}</ul>:<p>No role assignments are visible.</p>}</section>
 <p role="status">{message}</p><p style={{fontSize:13,color:"#64748b"}}>Only an Owner can assign the protected Owner role. New users must accept their email invitation before signing in.</p>
 </main>;
}
