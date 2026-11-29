import {useCallback,useEffect,useState} from "react";
import {supabase,requireSupabase,createRegionClient} from "../database/client.js";
import {useRegion} from "./region.js";
import {uploadMediaAsset,getSignedMediaUrl} from "./storage.js";
export const entityTypes=[{type:"what_we_do",table:"what_we_do",label:"What We Do"},{type:"related_products",table:"related_products",label:"Related Products"},{type:"our_services",table:"our_services",label:"Our Services"},{type:"our_products",table:"our_products",label:"Our Products"},{type:"workshop",table:"workshops",label:"Workshops"},{type:"technician",table:"technicians",label:"Technicians"},{type:"contact",table:"contacts",label:"Contacts"},{type:"media",table:"media",label:"Media"}];

// Allowed public content relationships. Links are bidirectional.
export const relationRules={
 what_we_do:["related_products","our_services","media"],
 related_products:["what_we_do","our_services","our_products","workshop","media"],
 our_services:["what_we_do","related_products","our_products","workshop","technician","media"],
 our_products:["related_products","our_services","workshop","media"],
 workshop:["related_products","our_services","our_products","technician","contact","media"],
 technician:["our_services","workshop","media"],
 contact:["workshop"],
 media:["what_we_do","related_products","our_services","our_products","workshop","technician"]
};
export function canRelateEntities(sourceType,targetType){
 return Boolean(sourceType&&targetType&&sourceType!==targetType&&(relationRules[sourceType]||[]).includes(targetType));
}
export function useContentManager(entityType,fields){
 const config=entityTypes.find(x=>x.type===entityType);
 const managedFields=[...new Set([...fields,"icon_media_id"])];
 const region=useRegion();
 const [rows,setRows]=useState([]),[roles,setRoles]=useState([]),[regions,setRegions]=useState([]),[iconOptions,setIconOptions]=useState([]),[iconFile,setIconFileState]=useState(null),[recordId,setRecordId]=useState(null),[form,setForm]=useState({}),[selectedRoles,setSelectedRoles]=useState([]),[selectedRegions,setSelectedRegions]=useState([]),[loading,setLoading]=useState(Boolean(supabase)),[busy,setBusy]=useState(false),[error,setError]=useState(""),[notice,setNotice]=useState("");
 const load=useCallback(async()=>{
  if(!supabase||!config){setLoading(false);return;}
  setLoading(true);setError("");
  const client=createRegionClient(region.slug)||supabase;
  const [a,b,c,d]=await Promise.all([
   client.from(config.table).select("*").order("created_at",{ascending:false}),
   client.from("roles").select("id,name").order("name"),
   client.from("regions").select("id,name,slug").order("name"),
   client.from("media").select("id,name,file_path").eq("file_type","Icon").order("name")
  ]);
  if(a.error)setError(a.error.message);else setRows(a.data||[]);
  if(b.error)setError(old=>old||b.error.message);else setRoles(b.data||[]);
  if(c.error)setError(old=>old||c.error.message);else setRegions(c.data||[]);
  if(d.error)setError(old=>old||d.error.message);
  const options=await Promise.all((d.data||[]).map(async item=>{try{return{...item,signed_url:await getSignedMediaUrl(item.file_path,3600,region.slug)};}catch{return{...item,signed_url:""};}}));
  setIconOptions(options);
  setLoading(false);
 },[config?.table,region.slug]);
 useEffect(()=>{load();},[load]);
 function setField(name,value){setForm(old=>({...old,[name]:value}));if(name==="icon_media_id")setIconFileState(null);}
 function setIconFile(file){setIconFileState(file);if(file)setForm(old=>({...old,icon_media_id:""}));}
 async function selectRecord(row){
  setRecordId(row.id);setForm(Object.fromEntries(managedFields.map(f=>[f,row[f]??""])));setIconFileState(null);setError("");setNotice("");
  const client=createRegionClient(region.slug)||supabase;
  const [r,g]=await Promise.all([client.from("content_role_visibility").select("role:roles(name)").eq("entity_type",entityType).eq("entity_id",row.id),client.from("content_region_visibility").select("region:regions(name)").eq("entity_type",entityType).eq("entity_id",row.id)]);
  if(r.error||g.error){setError(r.error?.message||g.error?.message||"Visibility could not be loaded.");return;}
  setSelectedRoles((r.data||[]).map(x=>x.role?.name).filter(Boolean));setSelectedRegions((g.data||[]).map(x=>x.region?.name).filter(Boolean));
 }
 function reset(){setRecordId(null);setForm({});setIconFileState(null);setSelectedRoles([]);setSelectedRegions([]);setError("");setNotice("");}
 async function save(event){
  event?.preventDefault();if(!config||!supabase)return;
  if(!String(form.name||"").trim()||!String(form.slug||"").trim()){setError("Name and Slug are required.");return;}
  if(!selectedRoles.length){setError("Select at least one visible Role.");return;}
  if(!form.icon_media_id&&!iconFile){setError("Select an existing unique Icon or upload a new Icon.");return;}
  setBusy(true);setError("");setNotice("");
  const roleIds=roles.filter(x=>selectedRoles.includes(x.name)).map(x=>x.id),regionIds=regions.filter(x=>selectedRegions.includes(x.name)).map(x=>x.id);
  let iconMediaId=form.icon_media_id||"";
  try{
   if(iconFile){
    const uploaded=await uploadMediaAsset({file:iconFile,fileType:"Icon",name:String(form.name).trim()+" Icon",slug:(String(form.slug).trim()+"-icon-"+Date.now()).slice(0,80),description:"Unique Icon for "+String(form.name).trim(),roleIds,regionIds});
    iconMediaId=uploaded?.media?.id||"";
    if(!iconMediaId)throw new Error("Icon upload completed without a Media reference.");
   }
   const payload=Object.fromEntries(managedFields.map(f=>[f,f==="icon_media_id"?iconMediaId:(form[f]===""?null:form[f])]));
   const result=recordId?await supabase.from(config.table).update(payload).eq("id",recordId).select().single():await supabase.from(config.table).insert(payload).select().single();
   if(result.error||!result.data)throw new Error(result.error?.message||"Record could not be saved.");
   const visibility=await supabase.rpc("replace_content_visibility",{p_entity_type:entityType,p_entity_id:result.data.id,p_role_ids:roleIds,p_region_ids:regionIds});
   if(visibility.error)throw new Error("Record saved, but visibility was not updated: "+visibility.error.message);
   const iconVisibility=await supabase.rpc("replace_content_visibility",{p_entity_type:"media",p_entity_id:iconMediaId,p_role_ids:roleIds,p_region_ids:regionIds});
   if(iconVisibility.error)throw new Error("Record saved, but Icon visibility was not updated: "+iconVisibility.error.message);
   setNotice(recordId?"Changes saved.":"Record created.");reset();await load();
  }catch(err){setError(err.message||"Record could not be saved.");}
  setBusy(false);
 }
 async function remove(){if(!recordId||!window.confirm("Delete this record? Linked Relations must be removed first."))return;setBusy(true);setError("");const client=createRegionClient(region.slug)||supabase;const {error:e}=await client.from(config.table).delete().eq("id",recordId);if(e)setError(e.message);else{setNotice("Record deleted.");reset();await load();}setBusy(false);}
 return {rows,roles,regions,iconOptions,iconFile,setIconFile,recordId,form,setField,selectedRoles,setSelectedRoles,selectedRegions,setSelectedRegions,loading,busy,error,notice,selectRecord,reset,save,remove,reload:load};
}
async function attachIconUrls(items,client,regionSlug){
 const rows=(items||[]).filter(Boolean);
 const ids=[...new Set(rows.map(item=>item.icon_media_id).filter(Boolean))];
 if(!ids.length)return rows.map(item=>({...item,icon_url:""}));
 const {data,error}=await client.from("media").select("id,file_path").in("id",ids);
 if(error)throw error;
 const urls=await Promise.all((data||[]).map(async item=>{try{return[item.id,await getSignedMediaUrl(item.file_path,3600,regionSlug)];}catch{return[item.id,""];}}));
 const map=new Map(urls);
 return rows.map(item=>({...item,icon_url:map.get(item.icon_media_id)||""}));
}
export async function fetchVisibleContent(regionSlug="global"){
 const client=createRegionClient(regionSlug)||requireSupabase();
 const {data,error}=await client.rpc("get_visible_content",{p_region_slug:regionSlug});
 if(error)throw error;
 const items=(data||[]).map(item=>{
  const config=entityTypes.find(x=>x.type===item.entity_type);
  return {...(item.item||{}),entity_type:item.entity_type,entity_label:config?.label||item.entity_type};
 });
 const withIcons=await attachIconUrls(items,client,regionSlug);
 const withMediaUrls=await Promise.all(withIcons.map(async item=>{if(item.entity_type!=="media"||!item.file_path)return item;try{return{...item,signed_url:await getSignedMediaUrl(item.file_path,3600,regionSlug)};}catch{return{...item,signed_url:""};}}));
 return withMediaUrls.sort((a,b)=>new Date(b.created_at||0)-new Date(a.created_at||0));
}
export async function fetchVisibleRecord(entityType,entityId,regionSlug="global"){
 const client=createRegionClient(regionSlug)||requireSupabase();
 const {data,error}=await client.rpc("get_visible_content_record",{p_entity_type:entityType,p_entity_id:entityId,p_region_slug:regionSlug});
 if(error)throw error;
 if(!data)return null;
 const config=entityTypes.find(x=>x.type===entityType);
 const [item]=await attachIconUrls([{...data,entity_type:entityType,entity_label:config?.label||entityType}],client,regionSlug);
 return item;
}
export function useRelationManager(){
 const [records,setRecords]=useState({}),[relations,setRelations]=useState([]),[sourceType,setSourceType]=useState("what_we_do"),[sourceId,setSourceId]=useState(""),[selectedTargets,setSelectedTargets]=useState([]),[selectedRelation,setSelectedRelation]=useState(null),[loading,setLoading]=useState(Boolean(supabase)),[busy,setBusy]=useState(false),[error,setError]=useState(""),[notice,setNotice]=useState("");
 const load=useCallback(async()=>{if(!supabase){setLoading(false);return;}setLoading(true);setError("");const lists=await Promise.all(entityTypes.map(async x=>{const {data,error}=await supabase.from(x.table).select(x.type==="media"?"id,name,file_type":"id,name").order("name");if(error)throw error;return[x.type,data||[]];}));setRecords(Object.fromEntries(lists));const {data,error}=await supabase.from("relations").select("*").order("created_at",{ascending:false});if(error)setError(error.message);else setRelations(data||[]);setLoading(false);},[]);
 useEffect(()=>{load().catch(e=>{setError(e.message);setLoading(false);});},[load]);
 const eligibleRecords=type=>(records[type]||[]).filter(record=>type!=="media"||["Image","Video"].includes(record.file_type));
 const sourceOptions=eligibleRecords(sourceType),allowedTargetTypes=relationRules[sourceType]||[],targetOptions=entityTypes.filter(x=>allowedTargetTypes.includes(x.type)).flatMap(x=>eligibleRecords(x.type).map(r=>({value:x.type+"|"+r.id,label:x.label+" — "+r.name})));
 async function save(event){
  event?.preventDefault();
  setError("");setNotice("");
  const selectedSourceId=String(sourceId||"").trim();
  const sourceExists=sourceOptions.some(record=>record.id===selectedSourceId);
  if(!selectedSourceId||!sourceExists){setError("Select a Source Name for the chosen Source Type before adding Target records.");return;}
  if(!selectedTargets.length){setError("Select at least one Target record.");return;}
  const inserts=selectedTargets.map(value=>{
   const [target_type,target_id]=String(value).split("|");
   // Relations are undirected; persist entity types in the database's lexical order.
   return sourceType<target_type
    ?{source_type:sourceType,source_id:selectedSourceId,target_type,target_id,created_by:null}
    :{source_type:target_type,source_id:target_id,target_type:sourceType,target_id:selectedSourceId,created_by:null};
  });
  const validTargets=inserts.every(item=>item.target_type&&item.target_id&&eligibleRecords(item.target_type).some(record=>record.id===item.target_id)&&canRelateEntities(sourceType,item.target_type));
  if(!validTargets){setError("One or more selected Target records are invalid. Please select them again.");return;}
  setBusy(true);
  try{
   const {data:userData,error:userError}=await supabase.auth.getUser();
   if(userError)throw userError;
   const rows=inserts.map(item=>({...item,created_by:userData.user?.id||null}));
   const {error:insertError}=await supabase.from("relations").insert(rows);
   if(insertError)throw insertError;
   setNotice("Relations saved.");
   setSourceId("");setSelectedTargets([]);setSelectedRelation(null);
   await load();
  }catch(error){
   setError(/duplicate key/i.test(error.message||"")?"One or more selected Relations already exist.":(error.message||"Relations could not be saved."));
  }finally{setBusy(false);}
 }
 async function remove(){if(!selectedRelation||!window.confirm("Delete only this Relation? Source and Target records will remain."))return;setBusy(true);const {error}=await supabase.from("relations").delete().eq("id",selectedRelation.id);if(error)setError(error.message);else{setNotice("Relation removed.");setSelectedRelation(null);await load();}setBusy(false);}
 return{records,relations,sourceType,setSourceType,sourceId,setSourceId,sourceOptions,targetOptions,allowedTargetTypes,setSelectedTargets,selectedTargets,selectedRelation,setSelectedRelation,loading,busy,error,notice,save,remove,reload:load};
}

export async function fetchVisibleRecordContext(entityType,entityId,regionSlug="global"){
 const client=createRegionClient(regionSlug)||requireSupabase();
 const {data,error}=await client.rpc("get_visible_record_context",{p_entity_type:entityType,p_entity_id:entityId,p_region_slug:regionSlug});
 if(error)throw error;
 if(!data)return null;
 const label=entityTypes.find(x=>x.type===entityType)?.label||entityType;
 const related=(data.related||[]).map(x=>({...x,entity_label:entityTypes.find(t=>t.type===x.entity_type)?.label||x.entity_type,item:{...x.item,entity_type:x.entity_type,entity_label:entityTypes.find(t=>t.type===x.entity_type)?.label||x.entity_type}}));
 const [recordWithIcon]=await attachIconUrls([{...data.record,entity_type:entityType,entity_label:label}],client,regionSlug);
 const relatedItems=await attachIconUrls(related.map(x=>x.item),client,regionSlug);
 async function withMediaUrl(item){
  if(item?.entity_type!=="media"||!item.file_path)return item;
  try{return{...item,signed_url:await getSignedMediaUrl(item.file_path,3600,regionSlug)};}
  catch{return{...item,signed_url:""};}
 }
 const record=await withMediaUrl(recordWithIcon);
 const mediaRelated=await Promise.all(relatedItems.map(withMediaUrl));
 return {...data,record,related:related.map((x,i)=>({...x,item:mediaRelated[i]}))};
}
