import { useEffect, useState } from "react";
import { supabase } from "../auth/Database.js";
const KEYS={Service:"services",Product:"products",Technician:"technicians",Workshop:"workshops"};
const MEDIA={images:"images",videos:"videos",icons:"icons",files:"files"};
function localRecords(key){try{return JSON.parse(localStorage.getItem("3btechhub:manager:"+key)||"[]")}catch{return[]}}
export default function DetailView(){
 const params=new URLSearchParams(window.location.hash.split("?")[1]||"");
 const id=params.get("id"),category=params.get("category")||"Service",collection=KEYS[category]||"services";
 const [item,setItem]=useState(()=>localRecords(collection).find(entry=>entry.id===id)||null);
 const [media,setMedia]=useState([]);
 const activeRegion=localStorage.getItem("3btechhub:active-region")||"Global";
 const activeLanguage=localStorage.getItem("3btechhub:active-language")||"English";
 const isVisible=(record)=>record?.visibility==="Public"&&(!record.region||record.region==="Global"||activeRegion==="Global"||record.region===activeRegion)&&(!record.language||record.language===activeLanguage);
 useEffect(()=>{let active=true;supabase.from("app_records").select("record_id,data").eq("collection",collection).eq("record_id",id||"").maybeSingle().then(({data,error})=>{if(!active)return;if(!error&&data)setItem({...data.data,id:data.record_id});else if(!data)setItem(localRecords(collection).find(entry=>entry.id===id)||null)});return()=>{active=false}},[collection,id]);
 useEffect(()=>{let active=true;if(!item){setMedia([]);return()=>{active=false}}
  Promise.all(Object.entries(MEDIA).map(async([field,key])=>{const ids=Array.isArray(item[field])?item[field]:[];if(!ids.length)return[];const {data,error}=await supabase.from("app_records").select("record_id,data").eq("collection",key).in("record_id",ids);return error?[]:(data||[]).map(row=>({...row.data,id:row.record_id,mediaType:field}));}))
  .then(groups=>{if(active)setMedia(groups.flat())});
  return()=>{active=false};
 },[item]);
 const visibleItem=isVisible(item)?item:null;
 return <main style={{padding:24}}><h1>{visibleItem?.name||"Content Details"}</h1>{visibleItem?<><p>{visibleItem.description}</p><dl>{Object.entries(visibleItem).filter(([key,value])=>!["id","createdAt","updatedAt","file","images","videos","icons","files"].includes(key)&&value).map(([key,value])=><div key={key} style={{marginBottom:12}}><dt><strong>{key}</strong></dt><dd>{Array.isArray(value)?value.join(", "):String(value)}</dd></div>)}</dl>{media.length>0&&<section><h2>Gallery</h2><div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(160px,1fr))",gap:12}}>{media.map(asset=><article key={asset.id}>{asset.mediaType==="images"&&asset.file&&<img src={asset.file} alt={asset.alt||asset.name} style={{width:"100%",maxHeight:220,objectFit:"contain"}}/>}{asset.mediaType==="videos"&&asset.file&&<video src={asset.file} controls style={{width:"100%"}}/>}{asset.mediaType==="icons"&&asset.file&&<img src={asset.file} alt={asset.name} style={{width:64,height:64,objectFit:"contain"}}/>}{asset.mediaType==="files"&&asset.file&&<a href={asset.file} target="_blank" rel="noreferrer">{asset.name}</a>}<p>{asset.name}</p></article>)}</div></section>}</>:<p>Select an item from the List View to see its details.</p>}</main>;
}
