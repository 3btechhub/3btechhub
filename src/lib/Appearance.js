import { supabase } from "../auth/Database.js";
const root=document.documentElement;
function apply(settings){
 if(settings.theme){root.dataset.theme=String(settings.theme).toLowerCase();localStorage.setItem("3btechhub:active-theme",settings.theme)}
 if(settings.colors){
  localStorage.setItem("3btechhub:color-settings",JSON.stringify(settings.colors));
  root.dataset.colorMode=settings.colors.mode||"light";
  (settings.colors[settings.colors.mode]||[]).forEach(token=>root.style.setProperty(token.key,token.value));
 }
 localStorage.setItem("3btechhub:appearance-settings",JSON.stringify(settings));
}
try{
 const theme=localStorage.getItem("3btechhub:active-theme")||"Classic";
 root.dataset.theme=theme.toLowerCase();
 const saved=JSON.parse(localStorage.getItem("3btechhub:color-settings")||"null");
 if(saved){root.dataset.colorMode=saved.mode||"light";(saved[saved.mode]||[]).forEach(token=>root.style.setProperty(token.key,token.value))}
}catch{}
supabase.from("app_records").select("data").eq("collection","appearance-settings").eq("record_id","global").maybeSingle()
 .then(({data,error})=>{if(!error&&data)apply(data.data||{})});
