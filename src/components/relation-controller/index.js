import {useEffect,useState} from "react";
import {supabase} from "../../database/client.js";
import {fetchVisibleRecord} from "../../services/records.js";

const MODULES={
 "Service Category":"service",
 "Product Category":"product_category",
 "Product":"product",
 "Workshop":"workshop",
 "Technician":"technician",
 "Gallery":"gallery"
};

export function useRelatedInfo(entityType,entityId,regionSlug="global"){
 const [items,setItems]=useState([]),[loading,setLoading]=useState(false),[error,setError]=useState("");
 useEffect(()=>{
  let active=true;
  async function load(){
   const currentModule=Object.entries(MODULES).find(([,type])=>type===entityType)?.[0];
   if(!supabase||!currentModule||!entityId){setItems([]);setLoading(false);return;}
   setLoading(true);setError("");
   try{
    const [outgoing,incoming]=await Promise.all([
     supabase.from("Relation").select("*").eq("source_module",currentModule).eq("source_id",entityId),
     supabase.from("Relation").select("*").eq("target_module",currentModule).eq("target_id",entityId)
    ]);
    if(outgoing.error)throw outgoing.error;
    if(incoming.error)throw incoming.error;
    const relations=[...(outgoing.data||[]),...(incoming.data||[])];
    const related=await Promise.all(relations.map(async relation=>{
     const forward=relation.source_module===currentModule&&relation.source_id===entityId;
     const module=forward?relation.target_module:relation.source_module;
     const id=forward?relation.target_id:relation.source_id;
     const type=MODULES[module];
     if(!type||!id)return null;
     let record;
     if(type==="product_category"){
      const result=await supabase.from("Product Category").select("*").eq("id",id).maybeSingle();
      if(result.error)throw result.error;
      record=result.data?{...result.data,entity_type:type}:null;
     }else record=await fetchVisibleRecord(type,id,regionSlug);
     return record?{...record,relation_type:relation.relation_type}:null;
    }));
    if(active)setItems(related.filter(Boolean));
   }catch(err){if(active){setItems([]);setError(err.message||"Related information could not be loaded.");}}
   finally{if(active)setLoading(false);}
  }
  load();
  return()=>{active=false;};
 },[entityType,entityId,regionSlug]);
 return {items,loading,error};
}
