import { useEffect, useState } from "react";
import ManagementPanel from "../components/Management-Panel.jsx";
import { useAuth } from "../auth/Auth.jsx";
import { supabase } from "../auth/Database.js";
import { applyLanguage, defaultLanguageForRegion } from "../lib/Localization.js";
const regions=[{id:"global",name:"Global",code:"GLOBAL",description:"Worldwide content. Permanent system region."},{id:"bangladesh",name:"Bangladesh",code:"BD",description:"Content for Bangladesh."},{id:"saudi-arabia",name:"Saudi Arabia",code:"SA",description:"Content for Saudi Arabia."}];
export default function Region() {
 const [active,setActive]=useState(()=>localStorage.getItem("3btechhub:active-region")||"Global");
 const {user}=useAuth();
 const [available,setAvailable]=useState(regions);
 useEffect(()=>{let activeRequest=true;const refresh=()=>{try{const saved=JSON.parse(localStorage.getItem("3btechhub:manager:regions")||"[]");if(saved.length)setAvailable(saved)}catch{}};supabase.from("app_records").select("record_id,data").eq("collection","regions").then(({data,error})=>{if(activeRequest&&!error&&data?.length){const next=data.map(row=>({...row.data,id:row.record_id}));setAvailable(next);localStorage.setItem("3btechhub:manager:regions",JSON.stringify(next))}});window.addEventListener("3btechhub:management-change",refresh);return()=>{activeRequest=false;window.removeEventListener("3btechhub:management-change",refresh)}},[]);
 useEffect(()=>{if(!user)return;supabase.from("user_preferences").select("region,language").eq("user_id",user.id).maybeSingle().then(({data})=>{if(data?.region){setActive(data.region);localStorage.setItem("3btechhub:active-region",data.region);const language=data.language||defaultLanguageForRegion(data.region);localStorage.setItem("3btechhub:active-language",language);applyLanguage(language)}})},[user?.id]);
 async function choose(value){const language=defaultLanguageForRegion(value);setActive(value);localStorage.setItem("3btechhub:active-region",value);localStorage.setItem("3btechhub:active-language",language);applyLanguage(language);window.dispatchEvent(new CustomEvent("3btechhub:localization-change",{detail:{region:value,language}}));if(user)await supabase.from("user_preferences").upsert({user_id:user.id,region:value,language,updated_at:new Date().toISOString()},{onConflict:"user_id"})}
 return <><section style={{padding:24}}><h1>Active Region</h1><label>Default Region <select value={active} onChange={e=>choose(e.target.value)}>{available.map(item=><option key={item.id} value={item.name}>{item.name}</option>)}</select></label></section><ManagementPanel title="Regions" description="Manage content regions. Global is permanent and cannot be deleted. The active region can be changed without deleting it." storageKey="regions" initialRecords={regions} immutableNames={["Global"]} fields={[
 {name:"name",label:"Region Name",required:true},{name:"code",label:"Region Code",required:true},{name:"description",label:"Description",type:"textarea"}
]} /></>;
}