import { useEffect, useState } from "react";
import ManagementPanel from "../components/Management-Panel.jsx";
import { useAuth } from "../auth/Auth.jsx";
import { supabase } from "../auth/Database.js";
import { applyLanguage } from "../lib/Localization.js";
const languages=[{id:"english",name:"English",code:"en",description:"Permanent system language."},{id:"bengali",name:"Bengali",code:"bn",description:"Bengali language."},{id:"arabic",name:"Arabic",code:"ar",description:"Arabic language."}];
export default function Language() {
 const [active,setActive]=useState(()=>localStorage.getItem("3btechhub:active-language")||"English");
 const {user}=useAuth();
 const [available,setAvailable]=useState(languages);
 useEffect(()=>{let activeRequest=true;const refresh=()=>{try{const saved=JSON.parse(localStorage.getItem("3btechhub:manager:languages")||"[]");if(saved.length)setAvailable(saved)}catch{}};supabase.from("app_records").select("record_id,data").eq("collection","languages").then(({data,error})=>{if(activeRequest&&!error&&data?.length){const next=data.map(row=>({...row.data,id:row.record_id}));setAvailable(next);localStorage.setItem("3btechhub:manager:languages",JSON.stringify(next))}});window.addEventListener("3btechhub:management-change",refresh);return()=>{activeRequest=false;window.removeEventListener("3btechhub:management-change",refresh)}},[]);
 useEffect(()=>{if(!user)return;supabase.from("user_preferences").select("language").eq("user_id",user.id).maybeSingle().then(({data})=>{if(data?.language){setActive(data.language);localStorage.setItem("3btechhub:active-language",data.language);applyLanguage(data.language)}})},[user?.id]);
 async function choose(value){setActive(value);localStorage.setItem("3btechhub:active-language",value);applyLanguage(value);if(user)await supabase.from("user_preferences").upsert({user_id:user.id,region:localStorage.getItem("3btechhub:active-region")||"Global",language:value,updated_at:new Date().toISOString()},{onConflict:"user_id"})}
 return <><section style={{padding:24}}><h1>Active Language</h1><label>Default Language <select value={active} onChange={e=>choose(e.target.value)}>{available.map(item=><option key={item.id} value={item.name}>{item.name}</option>)}</select></label></section><ManagementPanel title="Languages" description="Manage application languages. English is permanent and cannot be deleted. Changing the active language does not delete English." storageKey="languages" initialRecords={languages} immutableNames={["English"]} fields={[
 {name:"name",label:"Language Name",required:true},{name:"code",label:"Language Code",required:true},{name:"description",label:"Description",type:"textarea"}
]} /></>;
}