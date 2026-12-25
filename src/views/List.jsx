import { useEffect, useState } from "react";
import { supabase } from "../auth/Database.js";
const CATEGORIES={Service:"services",Product:"products",Technician:"technicians",Workshop:"workshops"};
export default function ListView(){
 const [category,setCategory]=useState("Service");
 const [items,setItems]=useState([]);
 useEffect(()=>{let active=true;const collection=CATEGORIES[category];supabase.from("app_records").select("record_id,data").eq("collection",collection).eq("visibility","Public").then(({data,error})=>{if(!active)return;if(!error&&data)setItems(data.map(row=>({...row.data,id:row.record_id})));else{try{setItems(JSON.parse(localStorage.getItem("3btechhub:manager:"+collection)||"[]"))}catch{setItems([])}}});return()=>{active=false}},[category]);
 return <main style={{padding:24}}><h1>Content List</h1><label>Content Category <select value={category} onChange={e=>setCategory(e.target.value)}>{Object.keys(CATEGORIES).map(name=><option key={name}>{name}</option>)}</select></label><ul>{items.map(item=><li key={item.id}><a href={`#/home/detail?id=${encodeURIComponent(item.id)}&category=${encodeURIComponent(category)}`}>{item.name}</a></li>)}</ul>{!items.length&&<p>No items in this category.</p>}</main>;
}