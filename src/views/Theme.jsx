import { useState } from "react";
import ManagementPanel from "../components/Management-Panel.jsx";
import { supabase } from "../auth/Database.js";
const themes=[
{id:"classic",name:"Classic",description:"Permanent baseline theme. This theme cannot be deleted."},
{id:"modern",name:"Modern",description:"A refined presentation based on the Classic foundation."},
{id:"future",name:"Future",description:"An advanced presentation profile based on Modern."}
];
export default function Theme() {
 const [active,setActive]=useState(()=>localStorage.getItem("3btechhub:active-theme")||"Classic");
 async function choose(value){
  setActive(value);localStorage.setItem("3btechhub:active-theme",value);document.documentElement.dataset.theme=value.toLowerCase();
  let current={};try{current=JSON.parse(localStorage.getItem("3btechhub:appearance-settings")||"{}")}catch{}
  const next={...current,theme:value};localStorage.setItem("3btechhub:appearance-settings",JSON.stringify(next));
  const {error}=await supabase.from("app_records").upsert({collection:"appearance-settings",record_id:"global",data:next},{onConflict:"collection,record_id"});
  if(error)console.error("Unable to sync theme preference:",error.message);
 }
 return <><section style={{padding:24}}><h1>Active Theme</h1><label>Default Theme <select value={active} onChange={e=>choose(e.target.value)}>{["Classic","Modern","Future"].map(x=><option key={x}>{x}</option>)}</select></label></section><ManagementPanel title="Themes" description="Manage theme profiles. Classic is permanent and cannot be deleted. Selecting a theme is separate from deleting a profile." storageKey="themes" initialRecords={themes} immutableNames={["Classic"]} fields={[
 {name:"name",label:"Theme Name",required:true},{name:"description",label:"Theme Description",type:"textarea"},{name:"status",label:"Status",type:"select",options:["Available","Draft"]}
]} /></>;
}