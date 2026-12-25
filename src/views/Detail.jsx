import { useEffect, useState } from "react";
import { supabase } from "../auth/Database.js";
const KEYS={Service:"services",Product:"products",Technician:"technicians",Workshop:"workshops"};
const RELATIONS={services:"services",products:"products",technicians:"technicians",workshops:"workshops",images:"images",videos:"videos",icons:"icons"};
function records(key){try{return JSON.parse(localStorage.getItem("3btechhub:manager:"+key)||"[]")}catch{return[]}}
export default function DetailView(){
 const params=new URLSearchParams(window.location.hash.split("?")[1]||"");
 const id=params.get("id"),category=params.get("category")||"Service",collection=KEYS[category]||"services";
 const [item,setItem]=useState(()=>records(collection).find(entry=>entry.id===id)||null);
 useEffect(()=>{let active=true;supabase.from("app_records").select("record_id,data").eq("collection",collection).eq("record_id",id||"").maybeSingle().then(({data,error})=>{if(!active)return;if(!error&&data)setItem({...data.data,id:data.record_id});else if(!data)setItem(records(collection).find(entry=>entry.id===id)||null)});return()=>{active=false}},[collection,id]);
 return <main style={{padding:24}}><h1>{item?.name||"Content Details"}</h1>{item?<dl>{Object.entries(item).filter(([key,value])=>!["id","createdAt","updatedAt","file"].includes(key)&&value).map(([key,value])=>{
  const relatedKey=RELATIONS[key];
  const display=relatedKey&&Array.isArray(value)?value.map(ref=>records(relatedKey).find(entry=>entry.id===ref)?.name||ref).join(", "):String(value);
  return <div key={key} style={{marginBottom:12}}><dt><strong>{key}</strong></dt><dd>{display}</dd></div>;
 })}</dl>:<p>Select an item from the List View to see its details.</p>}</main>;
}
