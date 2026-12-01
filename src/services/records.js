import {useCallback,useEffect,useRef,useState} from "react";
import {supabase,requireSupabase} from "../database/client.js";
import {useRegion} from "./region.js";
import {uploadMediaAsset,getSignedMediaUrl} from "./storage.js";
export const entityTypes=[
 {type:"service",table:"What We Do",label:"What We Do"},
 {type:"product",table:"Our Products",label:"Our Products"},
 {type:"workshop",table:"Workshops",legacyTable:"Our Workshops",label:"Workshops"},
 {type:"technician",table:"Technicians",legacyTable:"Our Technicians",label:"Technicians"},
 {type:"media",table:"Gallery",label:"Gallery"}
];

// Allowed public content relationships. Product family and sellable Product records can relate to each other.
export const relationRules={
 service:["product","workshop","technician","media"],
 product:["service","product","workshop","technician","media"],
 workshop:["product","technician","media"],
 technician:["service","product","workshop","media"],
 media:["service","product","workshop","technician","media"]
};
export const detailRelationRules={
 service:["product","workshop","technician","media"],
 product:["service","product","workshop","technician","media"],
 workshop:[],
 technician:[],
 media:["media"]
};
export function generateSlug(value){
 return String(value??"").normalize("NFKD").replace(/[\u0300-\u036f]/g,"").toLowerCase().trim().replace(/[^\p{L}\p{N}]+/gu,"-").replace(/^-+|-+$/g,"");
}
export function canRelateEntities(sourceType,targetType){
 const sameTypeAllowed=sourceType===targetType&&["media","product"].includes(sourceType);
 return Boolean(sourceType&&targetType&&(sameTypeAllowed||sourceType!==targetType)&&(relationRules[sourceType]||[]).includes(targetType));
}
export function useContentManager(entityType,fields){
 const config=entityTypes.find(x=>x.type===entityType);
 const managedFields=[...new Set([...fields,"icon_media_id"])];
 const region=useRegion();
 const [resolvedTable,setResolvedTable]=useState(config?.table||"");
 const slugManuallyEdited=useRef(false);
 const [rows,setRows]=useState([]),[roles,setRoles]=useState([]),[regions,setRegions]=useState([]),[iconOptions,setIconOptions]=useState([]),[iconFile,setIconFileState]=useState(null),[recordId,setRecordId]=useState(null),[form,setForm]=useState({}),[selectedRoles,setSelectedRoles]=useState([]),[selectedRegions,setSelectedRegions]=useState([]),[loading,setLoading]=useState(Boolean(supabase)),[busy,setBusy]=useState(false),[error,setError]=useState(""),[notice,setNotice]=useState("");
 const load=useCallback(async()=>{
  if(!supabase||!config){setLoading(false);return;}
  setLoading(true);setError("");
  const client=supabase;
  const [primary,b,c,d]=await Promise.all([
   client.from(config.table).select("*").order("created_at",{ascending:false}),
   client.from("Role").select("id,name").order("name"),
   client.from("Region").select("id,name,slug").order("name"),
   client.from("Icon").select("id,name,file_path,url").order("name")
  ]);
  let a=primary,tableName=config.table;
  if(a.error&&config.legacyTable){
   const fallback=await client.from(config.legacyTable).select("*").order("created_at",{ascending:false});
   if(!fallback.error){a=fallback;tableName=config.legacyTable;}
  }
  setResolvedTable(tableName);
  if(a.error)setError(a.error.message);else setRows(a.data||[]);
  if(b.error)setError(old=>old||b.error.message);else setRoles(b.data||[]);
  if(c.error)setError(old=>old||c.error.message);else setRegions(c.data||[]);
  if(d.error)setError(old=>old||d.error.message);
  const options=await Promise.all((d.data||[]).map(async item=>{try{return{...item,signed_url:await getSignedMediaUrl(item.url||item.file_path,3600,region.slug)};}catch{return{...item,signed_url:""};}}));
  setIconOptions(options);
  setLoading(false);
 },[config?.table,config?.legacyTable,region.slug]);
 useEffect(()=>{load();},[load]);
 function setField(name,value){
  if(name==="slug")slugManuallyEdited.current=Boolean(String(value??"").trim());
  setForm(old=>{
   const next={...old,[name]:value};
   if(name==="name"&&!slugManuallyEdited.current)next.slug=generateSlug(value);
   return next;
  });
  if(name==="icon_media_id")setIconFileState(null);
 }
 function setIconFile(file){setIconFileState(file);if(file)setForm(old=>({...old,icon_media_id:""}));}
 async function selectRecord(row){
  slugManuallyEdited.current=false;setRecordId(row.id);setForm(Object.fromEntries(managedFields.map(f=>[f,row[f]??""])));setIconFileState(null);setError("");setNotice("");
  const client=supabase;
  const [r,g]=await Promise.all([client.from("content_role_visibility").select("role:roles(name)").eq("entity_type",entityType).eq("entity_id",row.id),client.from("content_region_visibility").select("region:regions(name)").eq("entity_type",entityType).eq("entity_id",row.id)]);
  if(r.error||g.error){setError(r.error?.message||g.error?.message||"Visibility could not be loaded.");return;}
  setSelectedRoles((r.data||[]).map(x=>x.role?.name).filter(Boolean));setSelectedRegions((g.data||[]).map(x=>x.region?.name).filter(Boolean));
 }
 function reset(){slugManuallyEdited.current=false;setRecordId(null);setForm({});setIconFileState(null);setSelectedRoles([]);setSelectedRegions([]);setError("");setNotice("");}
 async function save(event){
  event?.preventDefault();if(!config||!supabase)return;
  if(!String(form.name||"").trim()||!String(form.slug||"").trim()){setError("Name and Slug are required.");return;}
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
   const result=recordId?await supabase.from(resolvedTable||config.table).update(payload).eq("id",recordId).select().single():await supabase.from(resolvedTable||config.table).insert(payload).select().single();
   if(result.error||!result.data)throw new Error(result.error?.message||"Record could not be saved.");
   const visibility=await supabase.rpc("replace_content_visibility",{p_entity_type:entityType,p_entity_id:result.data.id,p_role_ids:roleIds,p_region_ids:regionIds});
   if(visibility.error)throw new Error("Record saved, but visibility was not updated: "+visibility.error.message);
   if(iconMediaId){
    const iconVisibility=await supabase.rpc("replace_content_visibility",{p_entity_type:"media",p_entity_id:iconMediaId,p_role_ids:roleIds,p_region_ids:regionIds});
    if(iconVisibility.error)throw new Error("Record saved, but Icon visibility was not updated: "+iconVisibility.error.message);
   }
   setNotice(recordId?"Changes saved.":"Record created.");reset();await load();
  }catch(err){setError(err.message||"Record could not be saved.");}
  setBusy(false);
 }
 async function remove(){if(!recordId||!window.confirm("Delete this record? Linked Relations must be removed first."))return;setBusy(true);setError("");const client=supabase;const {error:e}=await client.from(resolvedTable||config.table).delete().eq("id",recordId);if(e)setError(e.message);else{setNotice("Record deleted.");reset();await load();}setBusy(false);}
 return {rows,roles,regions,iconOptions,iconFile,setIconFile,recordId,form,setField,selectedRoles,setSelectedRoles,selectedRegions,setSelectedRegions,loading,busy,error,notice,selectRecord,reset,save,remove,reload:load};
}
async function attachIconUrls(items,client,regionSlug){
 const rows=(items||[]).filter(Boolean);
 const ids=[...new Set(rows.map(item=>item.icon_media_id).filter(Boolean))];
 if(!ids.length)return rows.map(item=>({...item,icon_url:""}));
 // Icons are optional presentation data. A failed icon lookup must never hide
 // otherwise valid public content on Home, Lists, or Detail pages.
 const {data,error}=await client.from("Icon").select("id,file_path,url").in("id",ids);
 if(error){
  console.warn("[3B TECH HUB] Icon metadata could not be loaded; showing content without icons.",error);
  return rows.map(item=>({...item,icon_url:""}));
 }
 const urls=await Promise.all((data||[]).map(async item=>{try{return[item.id,await getSignedMediaUrl(item.url||item.file_path,3600,regionSlug)];}catch(error){console.warn("[3B TECH HUB] An icon URL could not be resolved.",error);return[item.id,""];}}));
 const map=new Map(urls);
 return rows.map(item=>({...item,icon_url:map.get(item.icon_media_id)||""}));
}
export async function fetchVisibleContent(regionSlug="global"){
 // The region is an explicit RPC argument. Use the primary client without
 // custom region headers so content retrieval does not depend on header state.
 const client=supabase||requireSupabase();
 let {data,error}=await client.rpc("get_visible_content",{p_region_slug:regionSlug});
 if(error){
  console.error("[3B TECH HUB] Regional content request failed; retrying globally.",{regionSlug,error});
  // Keep the public homepage useful during a regional RPC/cache failure.
  // The database function still applies its public role/visibility rules.
  const fallback=await client.rpc("get_visible_content",{p_region_slug:"global"});
  if(fallback.error)throw new Error("Content request failed for both the selected region and Global: "+fallback.error.message);
  data=fallback.data;
 }
 const items=(data||[]).map(item=>{
  const config=entityTypes.find(x=>x.type===item.entity_type);
  return {...(item.item||{}),entity_type:item.entity_type,entity_label:config?.label||item.entity_type};
 });
 const withIcons=await attachIconUrls(items,client,regionSlug);
 const withMediaUrls=await Promise.all(withIcons.map(async item=>{if(item.entity_type!=="media"||!item.file_path)return item;try{return{...item,signed_url:await getSignedMediaUrl(item.url||item.file_path,3600,regionSlug)};}catch{return{...item,signed_url:""};}}));
 return withMediaUrls.sort((a,b)=>new Date(b.created_at||0)-new Date(a.created_at||0));
}
export async function fetchVisibleHomeRelations(regionSlug="global"){
 const client=supabase||requireSupabase();
 let {data,error}=await client.rpc("get_visible_home_relations",{p_region_slug:regionSlug});
 if(error&&regionSlug!=="global"){
  console.warn("[3B TECH HUB] Regional homepage relationships request failed; retrying globally.",{regionSlug,error});
  const fallback=await client.rpc("get_visible_home_relations",{p_region_slug:"global"});
  if(fallback.error)throw new Error("Homepage relationships request failed for both the selected region and Global: "+fallback.error.message);
  data=fallback.data;
 }else if(error)throw error;
 return data||[];
}
export async function fetchVisibleHomeProductRelations(regionSlug="global"){
 const client=supabase||requireSupabase();
 let {data,error}=await client.rpc("get_visible_home_product_relations",{p_region_slug:regionSlug});
 if(error&&regionSlug!=="global"){
  const fallback=await client.rpc("get_visible_home_product_relations",{p_region_slug:"global"});
  if(fallback.error)throw new Error("Homepage Product relationships request failed for both the selected region and Global: "+fallback.error.message);
  data=fallback.data;
 }else if(error)throw error;
 return data||[];
}
export async function fetchVisibleRecord(entityType,entityId,regionSlug="global"){
 const client=requireSupabase();
 const {data,error}=await client.rpc("get_visible_content_record",{p_entity_type:entityType,p_entity_id:entityId,p_region_slug:regionSlug});
 if(error)throw error;
 if(!data)return null;
 const config=entityTypes.find(x=>x.type===entityType);
 const [item]=await attachIconUrls([{...data,entity_type:entityType,entity_label:config?.label||entityType}],client,regionSlug);
 return item;
}
export const relationGroups=[
 {type:"service",label:"What We Do"},
 {type:"product",label:"Our Products"},
 {type:"workshop",label:"Workshops"},
 {type:"technician",label:"Technicians"},
 {type:"media",label:"Gallery"}
];
export const relationFieldOptions={
 service:["Name","Icon","Description"],
 product:["Name","Icon","Description"],
 workshop:["Name","Icon","Description","Location"],
 technician:["Name","Icon","Description","Skill"],
 media:["Name","Media","Media Type","Description"]
};
export function useRelationManager(){
 const [records,setRecords]=useState({}),[relations,setRelations]=useState([]),[relationDisplayConfigs,setRelationDisplayConfigs]=useState([]),[displayConfigs,setDisplayConfigs]=useState({}),[sourceType,setSourceTypeState]=useState("service"),[sourceId,setSourceIdState]=useState(""),[selectedTargets,setSelectedTargets]=useState([]),[loading,setLoading]=useState(Boolean(supabase)),[busy,setBusy]=useState(false),[error,setError]=useState(""),[notice,setNotice]=useState("");
 const managedTypes=relationGroups.map(group=>group.type);
 const load=useCallback(async()=>{
  if(!supabase){setLoading(false);return;}
  setLoading(true);setError("");
  try{
   const lists=await Promise.all(entityTypes.map(async item=>{
    const query=item.type==="media"
     ?supabase.from(item.table).select("id,name,file_type").in("file_type",["Image","Video"]).order("name")
     :item.type==="contact"
      ?supabase.from(item.table).select("id,name,type").order("name")
      :supabase.from(item.table).select("id,name").order("name");
    const {data,error}=await query;
    if(error)throw error;
    return[item.type,data||[]];
   }));
   const [{data:relationRows,error:relationError},{data:configRows,error:configError}]=await Promise.all([
    supabase.from("relations").select("*").order("created_at",{ascending:false}),
    supabase.from("relation_display_configs").select("*")
   ]);
   if(relationError)throw relationError;
   if(configError)throw configError;
   setRecords(Object.fromEntries(lists));
   setRelations(relationRows||[]);
   setRelationDisplayConfigs(configRows||[]);
  }catch(err){setError(err.message||"Relation data could not be loaded.");}
  finally{setLoading(false);}
 },[]);
 useEffect(()=>{load();},[load]);
 const sourceOptions=records[sourceType]||[];
 const targetGroups=Object.fromEntries(relationGroups.map(group=>[group.type,records[group.type]||[]]));
 function relationTarget(row,type,id){
  if(row.source_type===type&&row.source_id===id)return{type:row.target_type,id:row.target_id};
  if(row.target_type===type&&row.target_id===id)return{type:row.source_type,id:row.source_id};
  return null;
 }
 function setSourceType(type){setSourceTypeState(type);setSourceIdState("");setSelectedTargets([]);setDisplayConfigs({});setError("");setNotice("");}
 function selectSource(type,id){
  setSourceTypeState(type);setSourceIdState(id);setError("");setNotice("");
  if(!id){setSelectedTargets([]);setDisplayConfigs({});return;}
  const existing=relations.map(row=>relationTarget(row,type,id)).filter(item=>item&&managedTypes.includes(item.type)).map(item=>item.type+"|"+item.id);
  setSelectedTargets([...new Set(existing)]);
  const configs=relationDisplayConfigs.filter(row=>row.source_type===type&&row.source_id===id);
  setDisplayConfigs(Object.fromEntries(configs.map(row=>[row.target_type,{display_fields:row.display_fields||[],display_order:row.display_order??0,is_visible:row.is_visible!==false}])));

 }
 function canSelectTarget(type,id){
  if(!sourceId||!id||(sourceType===type&&sourceType!=="media"&&sourceType!=="product"))return false;
  const alreadySelected=selectedTargets.includes(type+"|"+id);
  return alreadySelected||canRelateEntities(sourceType,type);
 }
 function toggleTarget(value,checked){
  setSelectedTargets(current=>checked?[...new Set([...current,value])]:current.filter(item=>item!==value));
  setError("");setNotice("");
 }
 const currentRelations=relations.filter(row=>
  (row.source_type===sourceType&&row.source_id===sourceId&&managedTypes.includes(row.target_type))||
  (row.target_type===sourceType&&row.target_id===sourceId&&managedTypes.includes(row.source_type))
 );
 const existingKeys=currentRelations.map(row=>{
  const target=relationTarget(row,sourceType,sourceId);
  return target?target.type+"|"+target.id:null;
 }).filter(Boolean);
 const desiredKeys=selectedTargets.filter(value=>{
  const [type,id]=value.split("|");
  return managedTypes.includes(type)&&(records[type]||[]).some(item=>item.id===id);
 });
 const hasChanges=existingKeys.some(value=>!desiredKeys.includes(value))||desiredKeys.some(value=>!existingKeys.includes(value));
 async function save(){
  if(!supabase||!sourceId)return;
  setBusy(true);setError("");setNotice("");
  try{
   const sourceExists=(records[sourceType]||[]).some(item=>item.id===sourceId);
   if(!sourceExists)throw new Error("The selected content item is no longer available.");
   const desired=new Set(desiredKeys);
   const existingByKey=new Map(currentRelations.map(row=>{
    const target=relationTarget(row,sourceType,sourceId);
    return[target?target.type+"|"+target.id:"",row];
   }));
   const additions=[...desired].filter(value=>!existingByKey.has(value)).map(value=>{
    const [target_type,target_id]=value.split("|");
    if(!canRelateEntities(sourceType,target_type))throw new Error("One or more selected relations are not supported.");
    const sourceFirst=sourceType===target_type?true:sourceType<target_type;
    return sourceFirst
     ?{source_type:sourceType,source_id:sourceId,target_type,target_id}
     :{source_type:target_type,source_id:target_id,target_type:sourceType,target_id:sourceId};
   });
   const removals=[...existingByKey].filter(([key])=>!desired.has(key)).map(([,row])=>row.id);
   if(additions.length){
    const {data:userData,error:userError}=await supabase.auth.getUser();
    if(userError)throw userError;
    const rows=additions.map(row=>({...row,created_by:userData.user?.id||null}));
    const {error:insertError}=await supabase.from("relations").insert(rows);
    if(insertError)throw insertError;
   }
   if(removals.length){
    const {error:deleteError}=await supabase.from("relations").delete().in("id",removals);
    if(deleteError)throw new Error("New relations were saved, but some removed relations could not be deleted: "+deleteError.message);
   }
   const configRows=relationGroups.filter(group=>canRelateEntities(sourceType,group.type)).map((group,index)=>{
    const config=displayConfigs[group.type]||{};
    return{source_type:sourceType,source_id:sourceId,target_type:group.type,display_fields:config.display_fields||relationFieldOptions[group.type]||[],display_order:Number.isFinite(Number(config.display_order))?Number(config.display_order):index,is_visible:config.is_visible!==false};
   });
   if(configRows.length){
    const {error:configError}=await supabase.from("relation_display_configs").upsert(configRows,{onConflict:"source_type,source_id,target_type"});
    if(configError)throw new Error("Relations saved, but display settings could not be saved: "+configError.message);
   }
   setNotice("Relations and detail display settings updated successfully.");
   await load();
   setSelectedTargets([...desired]);
  }catch(err){
   setError(/duplicate key/i.test(err.message||"")?"A selected relation already exists. The latest relation list has been reloaded.":(err.message||"Relations could not be saved."));
   await load();
  }finally{setBusy(false);}
 }
 function setDisplayFields(type,fields){setDisplayConfigs(old=>({...old,[type]:{...(old[type]||{}),display_fields:fields}}));}
 function setDisplayOrder(type,value){setDisplayConfigs(old=>({...old,[type]:{...(old[type]||{}),display_order:value}}));}
 function setGroupVisibility(type,value){setDisplayConfigs(old=>({...old,[type]:{...(old[type]||{}),is_visible:value}}));}
 return{records,relations,relationDisplayConfigs,displayConfigs,sourceType,sourceId,sourceOptions,targetGroups,selectedTargets,loading,busy,error,notice,hasChanges,setSourceType,selectSource,toggleTarget,canSelectTarget,setDisplayFields,setDisplayOrder,setGroupVisibility,save,reload:load};
}

export async function fetchVisibleRecordContext(entityType,entityId,regionSlug="global"){
 const client=requireSupabase();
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
