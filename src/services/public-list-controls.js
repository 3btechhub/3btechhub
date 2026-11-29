import {useEffect,useState} from "react";
import {supabase} from "../database/client.js";
export const defaultPublicListControls={search:true,filter:true,sort:true};
export function usePublicListControls(){
 const[controls,setControls]=useState(defaultPublicListControls);
 useEffect(()=>{let active=true;if(!supabase)return()=>{active=false;};supabase.rpc("get_public_list_controls").then(({data,error})=>{if(active&&!error&&data)setControls({...defaultPublicListControls,...data});}).catch(()=>{});return()=>{active=false;};},[]);
 return controls;
}
