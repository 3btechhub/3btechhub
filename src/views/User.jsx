import { useEffect, useState } from "react";
import { supabase } from "../auth/Database.js";
export default function User(){
 const [users,setUsers]=useState([]),[userId,setUserId]=useState(""),[role,setRole]=useState("Member"),[busy,setBusy]=useState(false),[message,setMessage]=useState("");
 async function load(){const {data,error}=await supabase.from("user_roles").select("user_id,role,created_at").order("created_at",{ascending:false});if(error){setMessage(error.message);return}setUsers(data||[])}
 useEffect(()=>{load()},[]);
 async function save(event){event.preventDefault();setBusy(true);setMessage("");const {error}=await supabase.from("user_roles").upsert({user_id:userId.trim(),role},{onConflict:"user_id"});if(error)setMessage(error.message);else{setMessage("User role saved.");setUserId("");await load()}setBusy(false)}
 async function remove(item){if(item.role==="Owner"){setMessage("Owner access cannot be removed here.");return}if(!window.confirm("Remove this user's role record?"))return;const {error}=await supabase.from("user_roles").delete().eq("user_id",item.user_id);setMessage(error?error.message:"User role removed.");if(!error)await load()}
 return <main style={{padding:24,maxWidth:900,margin:"0 auto"}}><h1>Users</h1><p>Assign an application role to an existing Supabase account. New accounts are created through Sign-Up; use that account's UUID here.</p>
 <form onSubmit={save} style={{display:"grid",gap:12,padding:18,border:"1px solid #cbd5e1",borderRadius:10,background:"var(--surface-color,#fff)"}}>
 <label>User ID (UUID)<input required value={userId} onChange={e=>setUserId(e.target.value)} placeholder="Supabase Auth user UUID"/></label>
 <label>Role<select value={role} onChange={e=>setRole(e.target.value)}>{["Admin","Member","Visitor"].map(x=><option key={x}>{x}</option>)}</select></label>
 <button type="submit" disabled={busy}>{busy?"Saving...":"Assign Role"}</button>
 </form>
 <section style={{marginTop:24}}><h2>Registered Role Assignments ({users.length})</h2>{users.length?<ul>{users.map(item=><li key={item.user_id} style={{padding:12,borderTop:"1px solid #cbd5e1"}}><strong>{item.role}</strong><p>{item.user_id}</p><small>{new Date(item.created_at).toLocaleString()}</small>{item.role!=="Owner"&&<button type="button" onClick={()=>remove(item)} style={{marginLeft:12}}>Remove</button>}</li>)}</ul>:<p>No role assignments are visible.</p>}</section>
 <p role="status">{message}</p><p style={{fontSize:13,color:"#64748b"}}>Owner is a protected system role. The first Owner must be assigned through the Supabase SQL editor after confirming the correct account.</p>
 </main>;
}
