import {useCallback,useEffect,useState} from "react";
import {supabase,requireSupabase,createRegionClient} from "../database/client.js";
export const entityTypes=[{type:"service",table:"services",label:"Service"},{type:"product",table:"products",label:"Product"},{type:"workshop",table:"workshops",label:"Workshop"},{type:"technician",table:"technicians",label:"Technician"},{type:"contact",table:"contacts",label:"Contact"},{type:"media",table:"media",label:"Media"}];
export function useContentManager(entityType,fields){
 const config=entityTypes.find(x=>x.type===entityType);
 const [rows,setRows]=useState([]),[roles,setRoles]=useState([]),[regions,setRegions]=useState([]),[recordId,setRecordId]=useState(null),[form,setForm]=useState({}),[selectedRoles,setSelectedRoles]=useState([]),[selectedRegions,setSelectedRegions]=useState([]),[loading,setLoading]=useState(Boolean(supabase)),[busy,setBusy]=useState(false),[error,setError]=useState(""),[notice,setNotice]=useState("");
 const load=useCallback(async()=>{if(!supabase||!config){setLoading(false);return;}setLoading(true);setError("");const [a,b,c]=await Promise.all([supabase.from(config.table).select("*").order("created_at",{ascending:false}),supabase.from("roles").select("id,name").order("name"),supabase.from("regions").select("id,name,slug").order("name")]);if(a.error)setError(a.error.message);else setRows(a.data||[]);if(b.error)setError(old=>old||b.error.message);else setRoles(b.data||[]);if(c.error)setError(old=>old||c.error.message);else setRegions(c.data||[]);setLoading(false);},[config?.table]);
 useEffect(()=>{load();},[load]);
 function setField(name,value){setForm(old=>({...old,[name]:value}));}
 async function selectRecord(row){setRecordId(row.id);setForm(Object.fromEntries(fields.map(f=>[f,row[f]??""])));setError("");setNotice("");const [r,g]=await Promise.all([supabase.from("content_role_visibility").select("role:roles(name)").eq("entity_type",entityType).eq("entity_id",row.id),supabase.from("content_region_visibility").select("region:regions(name)").eq("entity_type",entityType).eq("entity_id",row.id)]);if(r.error||g.error){setError(r.error?.message||g.error?.message||"Visibility could not be loaded.");return;}setSelectedRoles((r.data||[]).map(x=>x.role?.name).filter(Boolean));setSelectedRegions((g.data||[]).map(x=>x.region?.name).filter(Boolean));}
 function reset(){setRecordId(null);setForm({});setSelectedRoles([]);setSelectedRegions([]);setError("");setNotice("");}
 async function save(event){event?.preventDefault();if(!config)return;if(!String(form.name||"").trim()||!String(form.slug||"").trim()){setError("Name and Slug are required.");return;}if(!selectedRoles.length){setError("Select at least one visible Role.");return;}setBusy(true);setError("");setNotice("");const payload=Object.fromEntries(fields.map(f=>[f,form[f]===""?null:form[f]]));const result=recordId?await supabase.from(config.table).update(payload).eq("id",recordId).select().single():await supabase.from(config.table).insert(payload).select().single();if(result.error||!result.data){setError(result.error?.message||"Record could not be saved.");setBusy(false);return;}const roleIds=roles.filter(x=>selectedRoles.includes(x.name)).map(x=>x.id),regionIds=regions.filter(x=>selectedRegions.includes(x.name)).map(x=>x.id);const visibility=await supabase.rpc("replace_content_visibility",{p_entity_type:entityType,p_entity_id:result.data.id,p_role_ids:roleIds,p_region_ids:regionIds});if(visibility.error){setError("Record saved, but visibility was not updated: "+visibility.error.message);await load();setBusy(false);return;}setNotice(recordId?"Changes saved.":"Record created.");reset();await load();setBusy(false);}
 async function remove(){if(!recordId||!window.confirm("Delete this record? Linked Relations must be removed first."))return;setBusy(true);setError("");const {error:e}=await supabase.from(config.table).delete().eq("id",recordId);if(e)setError(e.message);else{setNotice("Record deleted.");reset();await load();}setBusy(false);}
 return {rows,roles,regions,recordId,form,setField,selectedRoles,setSelectedRoles,selectedRegions,setSelectedRegions,loading,busy,error,notice,selectRecord,reset,save,remove,reload:load};
}
export async function fetchVisibleContent(regionSlug="global"){
 const client=requireSupabase();
 const {data,error}=await client.rpc("get_visible_content",{p_region_slug:regionSlug});
 if(error)throw error;
 return (data||[]).map(item=>{
  const config=entityTypes.find(x=>x.type===item.entity_type);
  return {...(item.item||{}),entity_type:item.entity_type,entity_label:config?.label||item.entity_type};
 }).sort((a,b)=>new Date(b.created_at||0)-new Date(a.created_at||0));
}
export async function fetchVisibleRecord(entityType,entityId,regionSlug="global"){
 const client=requireSupabase();
 const {data,error}=await client.rpc("get_visible_content_record",{p_entity_type:entityType,p_entity_id:entityId,p_region_slug:regionSlug});
 if(error)throw error;
 if(!data)return null;
 const config=entityTypes.find(x=>x.type===entityType);
 return {...data,entity_type:entityType,entity_label:config?.label||entityType};
}
export function useRelationManager(){
 const [records,setRecords]=useState({}),[relations,setRelations]=useState([]),[sourceType,setSourceType]=useState("service"),[sourceId,setSourceId]=useState(""),[selectedTargets,setSelectedTargets]=useState([]),[selectedRelation,setSelectedRelation]=useState(null),[loading,setLoading]=useState(Boolean(supabase)),[busy,setBusy]=useState(false),[error,setError]=useState(""),[notice,setNotice]=useState("");
 const load=useCallback(async()=>{if(!supabase){setLoading(false);return;}setLoading(true);setError("");const lists=await Promise.all(entityTypes.map(async x=>{const {data,error}=await supabase.from(x.table).select("id,name").order("name");if(error)throw error;return[x.type,data||[]];}));setRecords(Object.fromEntries(lists));const {data,error}=await supabase.from("relations").select("*").order("created_at",{ascending:false});if(error)setError(error.message);else setRelations(data||[]);setLoading(false);},[]);
 useEffect(()=>{load().catch(e=>{setError(e.message);setLoading(false);});},[load]);
 const sourceOptions=records[sourceType]||[],targetOptions=entityTypes.filter(x=>x.type!==sourceType).flatMap(x=>(records[x.type]||[]).map(r=>({value:x.type+"|"+r.id,label:x.label+" — "+r.name})));
 async function save(event){event?.preventDefault();if(!sourceId||!selectedTargets.length){setError("Choose a Source and at least one Target.");return;}setBusy(true);setError("");const {data:user}=await supabase.auth.getUser();const inserts=selectedTargets.map(t=>{const [target_type,target_id]=t.split("|");return{source_type:sourceType,source_id:sourceId,target_type,target_id,created_by:user.user?.id};});const {error}=await supabase.from("relations").insert(inserts);if(error)setError(/duplicate key/i.test(error.message)?"One or more selected Relations already exist.":error.message);else{setNotice("Relations saved.");setSourceId("");setSelectedTargets([]);await load();}setBusy(false);}
 async function remove(){if(!selectedRelation||!window.confirm("Delete only this Relation? Source and Target records will remain."))return;setBusy(true);const {error}=await supabase.from("relations").delete().eq("id",selectedRelation.id);if(error)setError(error.message);else{setNotice("Relation removed.");setSelectedRelation(null);await load();}setBusy(false);}
 return{records,relations,sourceType,setSourceType,sourceId,setSourceId,sourceOptions,targetOptions,selectedTargets,setSelectedTargets,selectedRelation,setSelectedRelation,loading,busy,error,notice,save,remove,reload:load};
}

export async function fetchVisibleRecordContext(entityType,entityId,regionSlug="global"){
 const client=requireSupabase();
 const {data,error}=await client.rpc("get_visible_record_context",{
  p_entity_type:entityType,
  p_entity_id:entityId,
  p_region_slug:regionSlug
 });
 if(error)throw error;
 if(!data)return null;
 const label=entityTypes.find(x=>x.type===entityType)?.label||entityType;
 return {
  ...data,
  record:{...data.record,entity_type:entityType,entity_label:label},
  related:(data.related||[]).map(x=>({
   ...x,
   entity_label:entityTypes.find(t=>t.type===x.entity_type)?.label||x.entity_type,
   item:{...x.item,entity_type:x.entity_type,entity_label:entityTypes.find(t=>t.type===x.entity_type)?.label||x.entity_type}
  }))
 };
}
