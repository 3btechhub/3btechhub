import React,{createContext,useCallback,useContext,useEffect,useState} from "react";
import { watchColorScheme } from "../components/device-preference-collector/index.js";
import { supabase } from "../database/client.js";

const ThemeContext=createContext({variant:"light",setVariant:()=>{}});
function getInitialVariant(){
 try{const saved=window.localStorage.getItem("3b-theme");if(saved==="light"||saved==="dark")return saved;}catch{}
 if(typeof window==="undefined"||typeof window.matchMedia!=="function")return "light";
 return window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";
}
export function ThemeProvider({children}){
 const[variant,setVariantState]=useState(getInitialVariant);
 const[themeName,setThemeName]=useState("Classic");
 const[configuration,setConfiguration]=useState({light:{},dark:{}});
 useEffect(()=>{
  let active=true;
  const load=async()=>{
   if(!supabase){setThemeName("Classic");setConfiguration({light:{},dark:{}});return;}
   const{data,error}=await supabase.from("Theme").select("name,configuration").eq("is_active",true).maybeSingle();
   if(!active)return;
   if(!error&&data){setThemeName(data.name||"Classic");setConfiguration(data.configuration||{light:{},dark:{}});}
   else if(!data){setThemeName("Classic");setConfiguration({light:{},dark:{}});}
  };
  load();
  window.addEventListener("3b-theme-change",load);
  return()=>{active=false;window.removeEventListener("3b-theme-change",load);};
 },[]);
 const setVariant=useCallback(next=>{
  if(next!=="light"&&next!=="dark")return;
  setVariantState(next);
  try{window.localStorage.setItem("3b-theme",next);}catch{}
 },[]);
 useEffect(()=>{
  const stop=watchColorScheme(next=>{
   try{if(window.localStorage.getItem("3b-theme"))return;}catch{}
   setVariantState(next);
  });
  return stop;
 },[]);
 useEffect(()=>{
  const root=document.documentElement;
  root.dataset.theme=variant;
  root.dataset.themeName=String(themeName||"Classic").toLowerCase().replace(/[^a-z0-9-]+/g,"-");
  const variables=configuration?.[variant]||{};
  for(const[key,value]of Object.entries(variables)){
   const cssName=key.startsWith("--")?key:"--"+key.replace(/[A-Z]/g,char=>"-"+char.toLowerCase());
   if(/^--[a-z0-9-]+$/.test(cssName)&&(typeof value==="string"||typeof value==="number"))root.style.setProperty(cssName,String(value));
  }
 },[variant,themeName,configuration]);
 return <ThemeContext.Provider value={{variant,setVariant}}>{children}</ThemeContext.Provider>;
}
export const useTheme=()=>useContext(ThemeContext);
