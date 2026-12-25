import { useEffect, useState } from "react";
const keys=["services","products","technicians","workshops"];
function readPublic(){try{const active=localStorage.getItem("3btechhub:active-region")||"Global";return keys.flatMap(key=>JSON.parse(localStorage.getItem("3btechhub:manager:"+key)||"[]").filter(item=>item.visibility==="Public"&&(!item.region||item.region==="Global"||active==="Global"||item.region===active)).map(item=>({...item,category:key})));}catch{return[]}}
export default function Overview(){
 const [items,setItems]=useState(readPublic);
 useEffect(()=>{const refresh=()=>setItems(readPublic());window.addEventListener("storage",refresh);return()=>window.removeEventListener("storage",refresh)},[]);
 return <main style={{padding:24}}><h1>Overview</h1><section style={{display:"grid",gap:16}}>{items.length?items.map(item=><article key={item.id} style={{padding:16,border:"1px solid #cbd5e1",borderRadius:8,background:"#fff"}}><h2>{item.name}</h2><p>{item.description}</p><small>{item.category}</small></article>):<p>No public content is available.</p>}</section></main>;
}