import {useCallback,useEffect,useRef,useState} from "react";
import {supabase,requireSupabase} from "../database/client.js";
import {useRegion} from "./region.js";
import {uploadMediaAsset,getSignedMediaUrl} from "./storage.js";

export const entityTypes=[
 {type:"service",table:"Service Category",label:"Service Category"},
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
 const managedFields=[...new Set([...fields,"icon_media_id"])];
 const region=useRegion();
 const [resolvedTable,setResolvedTable]=useState(config?.table||"");
 const slugManuallyEdited=useRef(false);
 const [rows,setRows]=useState([]),[iconOptions,setIconOptions]=useState([]),[iconFile,setIconFileState]=useState(null),[recordId,setRecordId]=useState(null),[form,setForm]=useState({}),[loading,setLoading]=useState(Boolean(supabase)),[busy,setBusy]=useState(false),[error,setError]=useState(""),[notice,setNotice]=useState("");
 const load=useCallback(async()=>{
  if(!supabase||!config){setLoading(false);return;}
  setLoading(true);setError("");
  const [primary,icons]=await Promise.all([
   supabase.from(config.table).select("*").order("created_at",{ascending:false}),
   supabase.from("Icon").select("id,name,file_path,url").order("name")
  ]);
  setResolvedTable(config.table);
  if(primary.error)setError(primary.error.message);else setRows(primary.data||[]);
  if(icons.error)setError(old=>old||icons.error.message);
  const options=await Promise.all((icons.data||[]).map(async item=>{try{return{...item,signed_url:await getSignedMediaUrl(item.url||item.file_path,3600,region.slug)};}catch{return{...item,signed_url:""};}}));
  setIconOptions(options);setLoading(false);
 },[config?.table,region.slug]);
 useEffect(()=>{load();},[load]);
 function setField(name,value){
  if(name==="slug")slugManuallyEdited.current=Boolean(String(value??"").trim());
  setForm(old=>{const next={...old,[name]:value};if(name==="name"&&!slugManuallyEdited.current)next.slug=generateSlug(value);return next;});
  if(name==="icon_media_id")setIconFileState(null);
 }
 function setIconFile(file){setIconFileState(file);if(file)setForm(old=>({...old,icon_media_id:""}));}
 function selectRecord(row){
  slugManuallyEdited.current=false;setRecordId(row.id);setForm(Object.fromEntries(managedFields.map(f=>[f,row[f]??""])));setIconFileState(null);setError("");setNotice("");
 }
 function reset(){slugManuallyEdited.current=false;setRecordId(null);setForm({});setIconFileState(null);setError("");setNotice("");}
 async function save(event){
  event?.preventDefault();if(!config||!supabase)return;
  if(!String(form.name||"").trim()||!String(form.slug||"").trim()){setError("Name and Slug are required.");return;}
  setBusy(true);setError("");setNotice("");let iconMediaId=form.icon_media_id||"";
  try{
   if(iconFile){
    const uploaded=await uploadMediaAsset({file:iconFile,fileType:"Icon",tableName:"Icon",name:String(form.name).trim()+" Icon",slug:(String(form.slug).trim()+"-icon-"+Date.now()).slice(0,80),description:"Unique Icon for "+String(form.name).trim()});
    iconMediaId=uploaded?.record?.id||"";if(!iconMediaId)throw new Error("Icon upload completed without an Icon reference.");
   }
   const payload=Object.fromEntries(managedFields.map(f=>[f,f==="icon_media_id"?iconMediaId:(form[f]===""?null:form[f])]));
   const result=recordId?await supabase.from(resolvedTable||config.table).update(payload).eq("id",recordId).select().single():await supabase.from(resolvedTable||config.table).insert(payload).select().single();
   if(result.error||!result.data)throw new Error(result.error?.message||"Record could not be saved.");
   setNotice(recordId?"Changes saved.":"Record created.");reset();await load();
  }catch(err){setError(err.message||"Record could not be saved.");}
  setBusy(false);
 }
 async function remove(){if(!recordId||!window.confirm("Delete this record?"))return;setBusy(true);setError("");const {error:e}=await supabase.from(resolvedTable||config.table).delete().eq("id",recordId);if(e)setError(e.message);else{setNotice("Record deleted.");reset();await load();}setBusy(false);}
 return {rows,iconOptions,iconFile,setIconFile,recordId,form,setField,loading,busy,error,notice,selectRecord,reset,save,remove,reload:load};
}

async function attachIconUrls(items,client,regionSlug){
 const rows=(items||[]).filter(Boolean),ids=[...new Set(rows.map(item=>item.icon_media_id).filter(Boolean))];
 if(!ids.length)return rows.map(item=>({...item,icon_url:""}));
 const {data,error}=await client.from("Icon").select("id,file_path,url").in("id",ids);
 if(error){console.warn("[3B TECH HUB] Icon metadata could not be loaded.",error);return rows.map(item=>({...item,icon_url:""}));}
 const urls=await Promise.all((data||[]).map(async item=>{try{return[item.id,await getSignedMediaUrl(item.url||item.file_path,3600,regionSlug)];}catch{return[item.id,""];}}));
 const map=new Map(urls);return rows.map(item=>({...item,icon_url:map.get(item.icon_media_id)||""}));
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
 if(entityType==="product_category"){
  const {data,error}=await client.from("Product Category").select("*").eq("id",entityId).maybeSingle();
  if(error)throw error;
  return data?{...data,entity_type:"product_category",entity_label:"Product Category"}:null;
 }
 const {data,error}=await client.rpc("get_visible_content_record",{p_entity_type:entityType,p_entity_id:entityId,p_region_slug:regionSlug});
 if(error)throw error;if(!data)return null;
 const [item]=await attachIconUrls([{...data,entity_type:entityType,entity_label:entityTypes.find(x=>x.type===entityType)?.label||entityType}],client,regionSlug);
 if(item?.entity_type==="gallery"&&item.file_path){try{return{...item,signed_url:await getSignedMediaUrl(item.url||item.file_path,3600,regionSlug)};}catch{return{...item,signed_url:""};}}
 return item;
}

export async function fetchProductCategories(){
 const {data,error}=await requireSupabase().from("Product Category").select("*").order("name");
 if(error)throw error;return data||[];
}
