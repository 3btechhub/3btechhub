import { useMemo } from "react";
const KEYS={Service:"services",Product:"products",Technician:"technicians",Workshop:"workshops"};
export default function DetailView(){
 const params=useMemo(()=>new URLSearchParams(window.location.hash.split("?")[1]||""),[]);
 const id=params.get("id"),category=params.get("category")||"Service";
 let item=null;
 try{item=JSON.parse(localStorage.getItem("3btechhub:manager:"+ (KEYS[category]||"services"))||"[]").find(entry=>entry.id===id)||null}catch{}
 return <main style={{padding:24}}><h1>{item?.name||"Content Details"}</h1>{item?<dl>{Object.entries(item).filter(([key,value])=>!["id","createdAt","updatedAt","file"].includes(key)&&value).map(([key,value])=><div key={key} style={{marginBottom:12}}><dt><strong>{key}</strong></dt><dd>{String(value)}</dd></div>)}</dl>:<p>Select an item from the List View to see its details.</p>}</main>;
}