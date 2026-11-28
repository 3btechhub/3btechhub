import React,{createContext,useCallback,useContext,useEffect,useState} from "react";
import { watchColorScheme } from "../components/device-preference-collector/index.js";

const ThemeContext=createContext({variant:"light",setVariant:()=>{}});
function getInitialVariant(){
 try{const saved=window.localStorage.getItem("3b-theme");if(saved==="light"||saved==="dark")return saved;}catch{}
 if(typeof window==="undefined"||typeof window.matchMedia!=="function")return "light";
 return window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";
}
export function ThemeProvider({children}){
 const[variant,setVariantState]=useState(getInitialVariant);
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
 useEffect(()=>{document.documentElement.dataset.theme=variant;},[variant]);
 return <ThemeContext.Provider value={{variant,setVariant}}>{children}</ThemeContext.Provider>;
}
export const useTheme=()=>useContext(ThemeContext);
