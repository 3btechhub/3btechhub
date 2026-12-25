import { useEffect, useState } from "react";
import ManagementPanel from "../components/Management-Panel.jsx";
import { supabase } from "../auth/Database.js";
const themes=[
{id:"classic",name:"Classic",description:"Permanent baseline theme. This theme cannot be deleted."},
{id:"modern",name:"Modern",description:"A refined presentation based on the Classic foundation."},
{id:"future",name:"Future",description:"An advanced presentation profile based on Modern."}
];
export default function Theme() {
 const [active,setActive]=useState(()=>localStorage.getItem("3btechhub:active-theme")||"Classic");
 const [available,setAvailable]=useState(themes);
 useEffect(()=>{let activeRequest=true;const refresh=()=>{try{const saved=JSON.parse(localStorage.getItem("3btechhub:manager:themes")||"[]");if(saved.length)setAvailable(saved)}catch{}};supabase.from("app_records").select("record_id,data").eq("collection","themes").then(({data,error})=>{if(activeRequest&&!error&&data?.length){const next=data.map(row=>({...row.data,id:row.record_id}));setAvailable(next);localStorage.setItem("3btechhub:manager:themes",JSON.stringify(next))}});window.addEventListener("3btechhub:management-change",refresh);return()=>{activeRequest=false;window.removeEventListener("3btechhub:management-change",refresh)}},[]);
 async function choose(value){
  setActive(value);localStorage.setItem("3btechhub:active-theme",value);document.documentElement.dataset.theme=value.toLowerCase();
  let current={};try{current=JSON.parse(localStorage.getItem("3btechhub:appearance-settings")||"{}")}catch{}
  const next={...current,theme:value};localStorage.setItem("3btechhub:appearance-settings",JSON.stringify(next));
  const {error}=await supabase.from("app_records").upsert({collection:"appearance-settings",record_id:"global",data:next},{onConflict:"collection,record_id"});
  if(error)console.error("Unable to sync theme preference:",error.message);
 }
 return <><section style={{padding:24}}><h1>Active Theme</h1><label>Default Theme <select value={active} onChange={e=>choose(e.target.value)}>{available.map(item=><option key={item.id} value={item.name}>{item.name}</option>)}</select></label></section><ManagementPanel title="Themes" description="Manage theme profiles. Classic is permanent and cannot be deleted. Selecting a theme is separate from deleting a profile." storageKey="themes" initialRecords={themes} immutableNames={["Classic"]} fields={[
 {name:"name",label:"Theme Name",required:true},{name:"description",label:"Theme Description",type:"textarea"},{name:"status",label:"Status",type:"select",options:["Available","Draft"]}
]} /></>;
}