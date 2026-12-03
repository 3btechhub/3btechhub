import React,{createContext,useCallback,useContext,useEffect,useLayoutEffect,useState} from "react";
import {watchColorScheme} from "../components/device-preference-collector/index.js";
import {supabase} from "../database/client.js";

const ThemeContext=createContext({variant:"light",setVariant:()=>{}});
let appliedVariables=new Set();
const aliases={
 background:"--background",surface:"--surface",elevatedSurface:"--surface-elevated",
 primaryColor:"--primary",secondaryColor:"--secondary",accentColor:"--accent",
 textColor:"--text",mutedTextColor:"--text-muted",borderColor:"--border",
 successColor:"--success",warningColor:"--warning",errorColor:"--danger",
 fontFamily:"--font-family",standardGap:"--standard-gap",borderStyle:"--border-style",
 transition:"--transition-normal"
};
function cssName(value){return value.startsWith("--")?value:"--"+value.replace(/[A-Z]/g,char=>"-"+char.toLowerCase());}
function applyConfiguration(root,configuration){
 for(const name of appliedVariables)root.style.removeProperty(name);
 appliedVariables=new Set();
 const set=(name,value)=>{
  if(typeof value!=="string"&&typeof value!=="number")return;
  const property=cssName(name);
  if(!/^--[a-z0-9-]+$/.test(property))return;
  root.style.setProperty(property,String(value));appliedVariables.add(property);
 };
 for(const[key,value]of Object.entries(configuration||{})){
  if(key==="transition"&&value&&typeof value==="object"){
   for(const[subKey,subValue]of Object.entries(value))set("--transition-"+subKey,subValue);
  }else if(aliases[key])set(aliases[key],value);
  else if(["typographyScale","componentSizeScale","spacingScale","radiusScale","shadowElevation"].includes(key)&&value&&typeof value==="object"){
   const prefix={typographyScale:"font",componentSizeScale:"component",spacingScale:"space",radiusScale:"radius",shadowElevation:"shadow"}[key];
   for(const[subKey,subValue]of Object.entries(value)){const normalized=subKey.replace(/[A-Z]/g,char=>"-"+char.toLowerCase());set("--"+prefix+"-"+normalized,subValue);}
  }else if(typeof value==="string"||typeof value==="number")set(key,value);
 }
}
function getInitialVariant(){
 try{const saved=window.localStorage.getItem("3b-theme");if(saved==="light"||saved==="dark")return saved;}catch{}
 if(typeof window==="undefined"||typeof window.matchMedia!=="function")return "light";
 return window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";
}
export function ThemeProvider({children}){
 const[variant,setVariantState]=useState(getInitialVariant);
 const[themeName,setThemeName]=useState("");
 const[configuration,setConfiguration]=useState({light:{},dark:{}});
 useEffect(()=>{
  let active=true;
  const load=async()=>{
   if(!supabase){setThemeName("");setConfiguration({light:{},dark:{}});return;}
   const{data,error}=await supabase.from("Theme").select("name,configuration").eq("is_active",true).maybeSingle();
   if(!active)return;
   if(!error&&data){setThemeName(data.name||"");setConfiguration(data.configuration||{light:{},dark:{}});}
   else if(!data){setThemeName("");setConfiguration({light:{},dark:{}});}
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
 useLayoutEffect(()=>{
  const root=document.documentElement;
  root.dataset.theme=variant;
  if(themeName)root.dataset.themeName=String(themeName).toLowerCase().replace(/[^a-z0-9-]+/g,"-");else delete root.dataset.themeName;
  applyConfiguration(root,configuration?.[variant]||{});
 },[variant,themeName,configuration]);
 return <ThemeContext.Provider value={{variant,setVariant,themeName}}>{children}</ThemeContext.Provider>;
}
export const useTheme=()=>useContext(ThemeContext);