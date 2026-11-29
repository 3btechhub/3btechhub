import {PageSkeleton} from "../../../components/page-skeleton/index.jsx";
import React,{useCallback,useEffect,useMemo,useState} from "react";
import {Card} from "../../../elements/card/index.jsx";
import {Input} from "../../../elements/input/index.jsx";
import {Button} from "../../../elements/button/index.jsx";
import {Checklist} from "../../../elements/checklist/index.jsx";
import {useAuth} from "../../../services/authentication.js";
import {supabase} from "../../../database/client.js";

const resourceLabels={
 "account.profile":"Account Profile","audits":"Audit Logs","content.contact":"Contacts",
 "content.media":"Media Library","content.our_products":"Our Products","content.our_services":"Our Services",
 "content.related_products":"Related Products","content.relation":"Relations","content.technician":"Technicians",
 "content.visibility":"Content Visibility","content.what_we_do":"What We Do","content.workshop":"Workshops",
 "customizations":"Customizations","dashboard":"Dashboard","permissions":"Permissions","preferences":"Preferences",
 "public.home":"Public Home","regions":"Regions","roles":"Roles","settings":"Settings","users":"Users"
};
const actionLabels={View:"View",Create:"Create",Update:"Edit / Update",Delete:"Delete",Assign:"Assign Permissions / Roles",AssignMember:"Assign Members",Upload:"Upload Media",Deactivate:"Activate / Deactivate",ManageSecurity:"Manage Security"};
const categoryFor=name=>name.startsWith("content.")?"Content Management":name.startsWith("account.")?"Account":name==="public.home"?"Public Website":["dashboard","audits"].includes(name)?"Dashboard & Monitoring":["users","roles","permissions"].includes(name)?"User & Access Management":["settings","preferences","customizations","regions"].includes(name)?"Website Configuration":"Other Permissions";
export function RolePage(){
 const{role:currentRole}=useAuth();
 const[roles,setRoles]=useState([]),[permissions,setPermissions]=useState([]),[selected,setSelected]=useState(null),[name,setName]=useState(""),[selectedPermissions,setSelectedPermissions]=useState([]),[loading,setLoading]=useState(true),[busy,setBusy]=useState(false),[error,setError]=useState(""),[notice,setNotice]=useState("");
 const owner=currentRole==="Owner",protectedRole=selected?.name==="Owner",fixedName=Boolean(selected?.is_system);
 const load=useCallback(async()=>{setLoading(true);setError("");const[r,p]=await Promise.all([supabase.from("roles").select("id,name,is_system").order("name"),supabase.from("permissions").select("id,name,action").order("name").order("action")]);if(r.error)setError(r.error.message);else setRoles(r.data||[]);if(p.error)setError(p.error.message);else setPermissions(p.data||[]);setLoading(false);},[]);
 useEffect(()=>{load();},[load]);
 async function choose(x){setSelected(x);setName(x.name);setError("");setNotice("");const{data,error}=await supabase.from("role_permissions").select("permission_id").eq("role_id",x.id);if(error)setError(error.message);else setSelectedPermissions((data||[]).map(y=>y.permission_id));}
 function reset(){setSelected(null);setName("");setSelectedPermissions([]);setError("");setNotice("");}
 async function save(e){e.preventDefault();if(!owner)return;if(!name.trim())return setError("Role Name is required.");if(!selected&&["Owner","Visitor","Admin","Member"].includes(name.trim()))return setError("This name is reserved for a system Role.");setBusy(true);setError("");try{let id=selected?.id;if(id){if(!selected.is_system){const{error}=await supabase.from("roles").update({name:name.trim()}).eq("id",id);if(error)throw error;}const{error}=await supabase.from("role_permissions").delete().eq("role_id",id);if(error)throw error;}else{const{data,error}=await supabase.from("roles").insert({name:name.trim(),is_system:false}).select("id").single();if(error)throw error;id=data.id;}if(selectedPermissions.length){const{error}=await supabase.from("role_permissions").insert(selectedPermissions.map(permission_id=>({role_id:id,permission_id})));if(error)throw error;}setNotice("Role and permissions saved.");reset();await load();}catch(err){setError(err.message||"Role could not be saved.");}setBusy(false);}
 async function remove(){if(!selected||selected.is_system||!owner||!window.confirm("Delete this Role? It must not be assigned to any User or Content."))return;setBusy(true);const{error}=await supabase.from("roles").delete().eq("id",selected.id);if(error)setError(error.message);else{setNotice("Role deleted.");reset();await load();}setBusy(false);}
 const grouped=useMemo(()=>{const categories={};for(const p of permissions){const category=categoryFor(p.name);const resource=p.name;categories[category]||={};categories[category][resource]||=[];categories[category][resource].push(p);}return categories;},[permissions]);
 function toggleResource(resourceRows,checked){const ids=resourceRows.map(p=>p.id);setSelectedPermissions(current=>checked?[...new Set([...current,...ids])]:current.filter(id=>!ids.includes(id)));}
 function toggleCategory(resourceMap,checked){const ids=Object.values(resourceMap).flat().map(p=>p.id);setSelectedPermissions(current=>checked?[...new Set([...current,...ids])]:current.filter(id=>!ids.includes(id)));}
 if(loading)return <PageSkeleton variant="form"/>;
 return <main className="page-shell">
  <Card size="large" title="Role Editor">
   <form className="field-stack" onSubmit={save}>
    <Input label="Role Name" value={name} onChange={e=>setName(e.target.value)} disabled={!owner||fixedName} required/>
    <div className="field-stack">
     <div><strong>Assign Permissions</strong><p className="muted">Choose exactly what this Role can view, create, edit, delete or manage. Permissions are grouped by area and resource.</p></div>
     <p className="muted">{selectedPermissions.length} of {permissions.length} permissions selected</p>
     {Object.entries(grouped).map(([category,resourceMap])=><section className="role-permission-group" key={category}>
      <div className="role-permission-group-heading"><strong>{category}</strong><Button size="small" variant="quiet" type="button" disabled={!owner||protectedRole} onClick={()=>toggleCategory(resourceMap,Object.values(resourceMap).flat().some(p=>!selectedPermissions.includes(p.id)))}>Select / Clear All</Button></div>
      {Object.entries(resourceMap).map(([resource,resourceRows])=><div className="role-permission-resource" key={resource}>
       <div className="role-permission-resource-heading"><strong>{resourceLabels[resource]||resource}</strong><Button size="small" variant="quiet" type="button" disabled={!owner||protectedRole} onClick={()=>toggleResource(resourceRows,resourceRows.some(p=>!selectedPermissions.includes(p.id)))}>Select / Clear</Button></div>
       <Checklist options={resourceRows.map(p=>({value:p.id,label:actionLabels[p.action]||p.action}))} value={selectedPermissions} onChange={setSelectedPermissions} disabled={!owner||protectedRole}/>
      </div>)}
     </section>)}
    </div>
    {!owner&&<p className="muted">Only Owner can create Roles or change Permission assignments.</p>}
    {error&&<p className="error-message" role="alert">{error}</p>}{notice&&<p className="success-message" role="status">{notice}</p>}
    <div className="action-row"><Button type="submit" disabled={!owner||protectedRole||busy}>{selected?"Save":"Create Role"}</Button><Button type="button" variant="quiet" onClick={reset}>Cancel</Button><Button type="button" variant="quiet" disabled={!selected||selected.is_system||!owner||busy} onClick={remove}>Delete</Button></div>
   </form>
  </Card>
  <Card title="Existing Roles" iconName="role-list-viewer">{roles.length?<div className="record-list">{roles.map(x=><button className={"record-row"+(selected?.id===x.id?" selected":"")} type="button" key={x.id} onClick={()=>choose(x)}><strong>{x.name}</strong><span>{x.is_system?"System Role":"Custom Role"}</span></button>)}</div>:<p>No Roles available.</p>}</Card>
 </main>;
}
