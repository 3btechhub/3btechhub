import {useCallback,useEffect,useRef,useState} from "react";
import {supabase,requireSupabase} from "../database/client.js";
import {useRegion} from "./region.js";
import {getSignedMediaUrl} from "./storage.js";

export const entityTypes=[
 {type:"service",table:"Service Category",label:"Service Category"},
 {type:"product_category",table:"Product Category",label:"Product Category"},
 {type:"product",table:"Product",label:"Product"},
 {type:"workshop",table:"Workshop",label:"Workshop"},
 {type:"technician",table:"Technician",label:"Technician"},
 {type:"gallery",table:"Gallery",label:"Gallery"}
];

export function generateSlug(value){
 return String(value??"").normalize("NFKD").replace(/[\u0300-\u036f]/g,"").toLowerCase().trim().replace(/[^\p{L}\p{N}]+/gu,"-").replace(/^-+|-+$/g,"");
}

export function useContentManager(entityType,fields){
 const config=entityTypes.find(x=>x.type===entityType);
 const managedFields=[...new Set(fields)];
 const region=useRegion();
 const [resolvedTable,setResolvedTable]=useState(config?.table||"");
 const slugManuallyEdited=useRef(false);
 const [rows,setRows]=useState([]),[recordId,setRecordId]=useState(null),[form,setForm]=useState({}),[loading,setLoading]=useState(Boolean(supabase)),[busy,setBusy]=useState(false),[error,setError]=useState(""),[notice,setNotice]=useState("");
 const load=useCallback(async()=>{
  if(!supabase||!config){setLoading(false);return;}
  setLoading(true);setError("");
  const {data,error}=await supabase.from(config.table).select("*").order("created_at",{ascending:false});
  setResolvedTable(config.table);
  if(error)setError(error.message);else setRows(data||[]);
  setLoading(false);
 },[config?.table,region.slug]);
 useEffect(()=>{load();},[load]);
 function setField(name,value){
  if(name==="slug")slugManuallyEdited.current=Boolean(String(value??"").trim());
  setForm(old=>{const next={...old,[name]:value};if(name==="name"&&!slugManuallyEdited.current)next.slug=generateSlug(value);return next;});
 }
 function selectRecord(row){
  slugManuallyEdited.current=false;setRecordId(row.id);setForm(Object.fromEntries(managedFields.map(f=>[f,row[f]??""])));setError("");setNotice("");
 }
 function reset(){slugManuallyEdited.current=false;setRecordId(null);setForm({});setError("");setNotice("");}
 async function save(event){
  event?.preventDefault();if(!config||!supabase)return;
  if(!String(form.name||"").trim()||!String(form.slug||"").trim()){setError("Name and Slug are required.");return;}
  setBusy(true);setError("");setNotice("");
  try{
   const payload=Object.fromEntries(managedFields.map(f=>[f,form[f]===""?null:form[f]]));
   const result=recordId?await supabase.from(resolvedTable||config.table).update(payload).eq("id",recordId).select().single():await supabase.from(resolvedTable||config.table).insert(payload).select().single();
   if(result.error||!result.data)throw new Error(result.error?.message||"Record could not be saved.");
   setNotice(recordId?"Changes saved.":"Record created.");reset();await load();
  }catch(err){setError(err.message||"Record could not be saved.");}
  setBusy(false);
 }
 async function remove(){if(!recordId||!window.confirm("Delete this record?"))return;setBusy(true);setError("");const {error:e}=await supabase.from(resolvedTable||config.table).delete().eq("id",recordId);if(e)setError(e.message);else{setNotice("Record deleted.");reset();await load();}setBusy(false);}
 return {rows,recordId,form,setField,loading,busy,error,notice,selectRecord,reset,save,remove,reload:load};
}

async function attachIconUrls(items,client,regionSlug){
 const rows=(items||[]).filter(Boolean);
 const moduleTypes={service:"Service Category",product:"Product",workshop:"Workshop",technician:"Technician"};
 const relations=[];
 for(const [entityType,moduleName] of Object.entries(moduleTypes)){
  const ids=rows.filter(item=>item.entity_type===entityType).map(item=>item.id).filter(Boolean);
  if(!ids.length)continue;
  const {data,error}=await client.from("Relation").select("source_id,target_id").eq("source_module",moduleName).eq("target_module","Icon").eq("relation_type","Icon").in("source_id",ids);
  if(error){console.warn("[3B TECH HUB] Icon relations could not be loaded.",error);continue;}
  relations.push(...(data||[]));
 }
 const iconIds=[...new Set(relations.map(item=>item.target_id).filter(Boolean))];
 if(!iconIds.length)return rows.map(item=>({...item,icon_url:""}));
 const {data,error}=await client.from("Icon").select("id,file_path,url").in("id",iconIds);
 if(error){console.warn("[3B TECH HUB] Icon metadata could not be loaded.",error);return rows.map(item=>({...item,icon_url:""}));}
 const urls=await Promise.all((data||[]).map(async item=>{try{return[item.id,await getSignedMediaUrl(item.url||item.file_path,3600,regionSlug)];}catch{return[item.id,""];}}));
 const iconUrlById=new Map(urls),iconBySource=new Map(relations.map(item=>[item.source_id,iconUrlById.get(item.target_id)||""]));
 return rows.map(item=>({...item,icon_url:iconBySource.get(item.id)||""}));
}

export async function fetchVisibleContent(regionSlug="global"){
 const client=supabase||requireSupabase();
 const {data,error}=await client.rpc("get_visible_content",{p_region_slug:regionSlug});
 if(error)throw new Error("Content request failed: "+error.message);
 const items=(data||[]).map(item=>{const config=entityTypes.find(x=>x.type===item.entity_type);return {...(item.item||{}),entity_type:item.entity_type,entity_label:config?.label||item.entity_type};});
 const withIcons=await attachIconUrls(items,client,regionSlug);
 return Promise.all(withIcons.map(async item=>{if(item.entity_type!=="gallery"||!item.file_path)return item;try{return{...item,signed_url:await getSignedMediaUrl(item.url||item.file_path,3600,regionSlug)};}catch{return{...item,signed_url:""};}})).then(rows=>rows.sort((a,b)=>new Date(b.created_at||0)-new Date(a.created_at||0)));
}

export async function fetchVisibleRecord(entityType,entityId,regionSlug="global"){
 const client=requireSupabase();
 const {data,error}=await client.rpc("get_visible_content_record",{p_entity_type:entityType,p_entity_id:entityId,p_region_slug:regionSlug});
 if(error)throw error;if(!data)return null;
 const [item]=await attachIconUrls([{...data,entity_type:entityType,entity_label:entityTypes.find(x=>x.type===entityType)?.label||entityType}],client,regionSlug);
 if(item?.entity_type==="gallery"&&item.file_path){try{return{...item,signed_url:await getSignedMediaUrl(item.url||item.file_path,3600,regionSlug)};}catch{return{...item,signed_url:""};}}
 return item;
}

export async function fetchProductIdsForCategory(categorySlug){
 const client=requireSupabase();
 const {data:category,error:categoryError}=await client.from("Product Category").select("id").eq("slug",categorySlug).maybeSingle();
 if(categoryError)throw categoryError;
 if(!category)return [];
 const {data,error}=await client.from("Relation").select("target_id").eq("source_module","Product Category").eq("source_id",category.id).eq("target_module","Product").eq("relation_type","Category");
 if(error)throw error;
 return (data||[]).map(item=>item.target_id);
}

export async function fetchProductCategories(regionSlug="global"){
 const client=requireSupabase();
 const {data,error}=await client.from("Product Category").select("*").order("name");
 if(error)throw error;
 const rows=data||[];
 if(regionSlug==="global"||!rows.length)return rows;
 const ids=rows.map(item=>item.id);
 const {data:relations,error:relationError}=await client.from("Relation").select("source_id,target_id")
  .eq("source_module","Product Category").eq("target_module","Region").eq("relation_type","Region").in("source_id",ids);
 if(relationError)throw relationError;
 const {data:region,error:regionError}=await client.from("Region").select("id").eq("slug",regionSlug).maybeSingle();
 if(regionError)throw regionError;
 const {data:globalRegion,error:globalError}=await client.from("Region").select("id").eq("slug","global").maybeSingle();
 if(globalError)throw globalError;
 const assigned=new Set((relations||[]).map(item=>item.source_id));
 const visible=new Set((relations||[]).filter(item=>item.target_id===region?.id||item.target_id===globalRegion?.id).map(item=>item.source_id));
 return rows.filter(item=>!assigned.has(item.id)||visible.has(item.id));
}
