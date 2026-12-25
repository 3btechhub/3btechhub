import { useState } from "react";
import ManagementPanel from "../components/Management-Panel.jsx";
import { useAuth } from "../auth/Auth.jsx";
import { supabase } from "../auth/Database.js";
const languages=[{id:"english",name:"English",code:"en",description:"Permanent system language."},{id:"bengali",name:"Bengali",code:"bn",description:"Bengali language."},{id:"arabic",name:"Arabic",code:"ar",description:"Arabic language."}];
export default function Language() {
 const [active,setActive]=useState(()=>localStorage.getItem("3btechhub:active-language")||"English");
 const {user}=useAuth();
 async function choose(value){setActive(value);localStorage.setItem("3btechhub:active-language",value);if(user)await supabase.from("user_preferences").upsert({user_id:user.id,language:value},{onConflict:"user_id"})}
 return <><section style={{padding:24}}><h1>Active Language</h1><label>Default Language <select value={active} onChange={e=>choose(e.target.value)}>{["English","Bengali","Arabic"].map(x=><option key={x}>{x}</option>)}</select></label></section><ManagementPanel title="Languages" description="Manage application languages. English is permanent and cannot be deleted. Changing the active language does not delete English." storageKey="languages" initialRecords={languages} immutableNames={["English"]} fields={[
 {name:"name",label:"Language Name",required:true},{name:"code",label:"Language Code",required:true},{name:"description",label:"Description",type:"textarea"}
]} /></>;
}