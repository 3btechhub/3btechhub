import {useEffect,useState} from "react";
import {supabase} from "../database/client.js";
export const defaultPublicListControls={search:true,filter:true,sort:true};
export function usePublicListControls(){
 const[controls,setControls]=useState(defaultPublicListControls);
 useEffect(()=>{let active=true;if(!supabase)return()=>{active=false;};supabase.from("settings").select("value").eq("name","public_list_controls").maybeSingle().then(({data,error})=>{if(active&&!error&&data?.value)setControls({...defaultPublicListControls,...data.value});}).catch(()=>{});return()=>{active=false;};},[]);
 return controls;
}
