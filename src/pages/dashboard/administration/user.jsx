import {PageSkeleton} from "../../../components/page-skeleton/index.jsx";
import React,{useCallback,useEffect,useState} from "react";
import {Card} from "../../../elements/card/index.jsx";
import {Input} from "../../../elements/input/index.jsx";
import {Selector} from "../../../elements/selector/index.jsx";
import {Button} from "../../../elements/button/index.jsx";
import {useAuth} from "../../../services/authentication.js";
import {supabase} from "../../../database/client.js";
export function UserPage(){
 const{role:currentRole}=useAuth();
 const[rows,setRows]=useState([]),[availableRoles,setAvailableRoles]=useState([]),[id,setId]=useState(null),[name,setName]=useState(""),[email,setEmail]=useState(""),[password,setPassword]=useState(""),[role,setRole]=useState("Member"),[loading,setLoading]=useState(true),[busy,setBusy]=useState(false),[error,setError]=useState(""),[notice,setNotice]=useState("");
 const roleOptions=availableRoles.filter(x=>x.name!=="Owner"&&(currentRole==="Owner"||x.name==="Member")).map(x=>({value:x.name,label:x.name})),selectedRow=rows.find(x=>x.id===id),isOwner=selectedRow?.role?.name==="Owner",restrictedByAdmin=Boolean(id&&currentRole==="Admin"&&selectedRow?.role?.name!=="Member");
 const load=useCallback(async()=>{if(!supabase){setLoading(false);return;}setLoading(true);const[u,r]=await Promise.all([supabase.from("User").select("id,name,email,status,role_id,created_at").order("created_at",{ascending:false}),supabase.from("Role").select("id,name,is_system").order("name")]);if(u.error)setError(u.error.message);if(r.error)setError(r.error.message);if(!u.error&&!r.error){setAvailableRoles(r.data||[]);setRows((u.data||[]).map(item=>({...item,role:{name:r.data.find(x=>x.id===item.role_id)?.name||"Visitor"}})));}setLoading(false);},[]);
 useEffect(()=>{load();},[load]);
 function reset(){setId(null);setName("");setEmail("");setPassword("");setRole("Member");setError("");setNotice("");}
 function choose(x){setId(x.id);setName(x.name||"");setEmail(x.email);setPassword("");setRole(x.role?.name||"Member");setError("");setNotice("");}
 async function save(e){e.preventDefault();if(isOwner||restrictedByAdmin)return;setBusy(true);setError("");try{if(!name.trim()||!email.trim())throw new Error("Name and Email are required.");if(id){const{error}=await supabase.from("User").update({name}).eq("id",id);if(error)throw error;const{data,error:invokeError}=await supabase.functions.invoke("manage-users",{body:{action:"assign-role",user_id:id,role}});if(invokeError)throw invokeError;if(data?.error)throw new Error(data.error);setNotice("User profile and Role updated.");}else{if(!password)throw new Error("Password is required for a new account.");const{data,error}=await supabase.functions.invoke("manage-users",{body:{action:"create",name,email,password,role}});if(error)throw error;if(data?.error)throw new Error(data.error);setNotice("User account created.");}reset();await load();}catch(err){setError(err.message||"User could not be saved.");}setBusy(false);}
 async function action(actionName,row){if(!row||row.role?.name==="Owner")return;const prompt=actionName==="delete"?"Permanently delete this account?":actionName==="deactivate"?"Deactivate this account?":"Reactivate this account?";if(!window.confirm(prompt))return;setBusy(true);setError("");try{const{data,error}=await supabase.functions.invoke("manage-users",{body:{action:actionName,user_id:row.id}});if(error)throw error;if(data?.error)throw new Error(data.error);setNotice("User action completed.");if(id===row.id)reset();await load();}catch(err){setError(err.message||"User action failed.");}setBusy(false);}
 if(loading)return <PageSkeleton variant="form"/>;
 return <main className="page-shell">
  <Card size="large" title="User Editor"><form className="field-stack" onSubmit={save}>
   <Input label="Name" value={name} onChange={e=>setName(e.target.value)} required disabled={isOwner||restrictedByAdmin}/>
   <Input label="Email" type="email" value={email} onChange={e=>setEmail(e.target.value)} required disabled={Boolean(id)||isOwner}/>
   <Input label="Password" type="password" value={password} onChange={e=>setPassword(e.target.value)} required={!id} disabled={Boolean(id)||isOwner} placeholder={id?"Password is managed by Auth":""}/>
   <Selector label="Role" options={roleOptions} value={role} onChange={e=>setRole(e.target.value)} disabled={isOwner||restrictedByAdmin}/>
   <p className="muted">Select a Role to give this person its assigned permissions. Create or customize Roles in Dashboard → Roles. Owner is protected and cannot be assigned.</p>
   {isOwner&&<p className="muted">The permanent Owner identity is immutable.</p>}
   {error&&<p className="error-message" role="alert">{error}</p>}{notice&&<p className="success-message" role="status">{notice}</p>}
   <div className="action-row"><Button type="submit" disabled={busy||isOwner||restrictedByAdmin}>{id?"Save":"Create"}</Button><Button type="button" variant="quiet" onClick={reset}>Cancel</Button><Button type="button" variant="quiet" disabled={!id||busy||isOwner||currentRole!=="Owner"} onClick={()=>action("delete",selectedRow)}>Delete</Button></div>
  </form></Card>
  <Card title="Existing Users" iconName="user-list-viewer">{rows.length?<div className="record-list">{rows.map(x=><div className="record-entry" key={x.id}><button className="record-row" type="button" onClick={()=>choose(x)}><strong>{x.name||x.email}</strong><span>{x.email} · {x.role?.name} · {x.status}</span></button>{x.role?.name!=="Owner"&&(currentRole==="Owner"||x.role?.name==="Member")&&<div className="action-row"><Button size="small" variant="quiet" disabled={busy} onClick={()=>action(x.status==="active"?"deactivate":"activate",x)}>{x.status==="active"?"Deactivate":"Activate"}</Button>{currentRole==="Owner"&&<Button size="small" variant="quiet" disabled={busy} onClick={()=>action("delete",x)}>Delete</Button>}</div>}</div>)}</div>:<p>No users yet.</p>}</Card>
 </main>;
}
