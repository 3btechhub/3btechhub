import {PageSkeleton} from "../../../components/page-skeleton/index.jsx";
import React,{useEffect,useState} from "react";
import {Card} from "../../../elements/card/index.jsx";
import {supabase} from "../../../database/client.js";

export function Audits(){
 const[rows,setRows]=useState([]),[relatedIds,setRelatedIds]=useState(new Set()),[ourProductIds,setOurProductIds]=useState(new Set()),[loading,setLoading]=useState(true),[error,setError]=useState("");
 useEffect(()=>{
  let active=true;
  Promise.all([
   supabase.from("audits").select("id,actor_id,action,resource_type,resource_id,timestamp,result,summary,source").order("timestamp",{ascending:false}).limit(200),
   supabase.from("related_products").select("id"),
   supabase.from("our_products").select("id")
  ]).then(([auditResult,relatedResult,productResult])=>{
   if(!active)return;
   if(auditResult.error||relatedResult.error||productResult.error)setError(auditResult.error?.message||relatedResult.error?.message||productResult.error?.message||"Audit records could not be loaded.");
   else{
    setRows(auditResult.data||[]);
    setRelatedIds(new Set((relatedResult.data||[]).map(x=>x.id)));
    setOurProductIds(new Set((productResult.data||[]).map(x=>x.id)));
   }
   setLoading(false);
  });
  return()=>{active=false;};
 },[]);
 if(loading)return <PageSkeleton variant="form"/>;
 function resourceLabel(row){
  if(row.resource_type==="services")return "What We Do";
  if(row.resource_type==="products"){if(relatedIds.has(row.resource_id))return "Related Products";if(ourProductIds.has(row.resource_id))return "Our Products";return "Content Record";}
  return row.resource_type;
 }
 function displaySummary(row){
  if(row.resource_type==="services"||row.resource_type==="products")return row.action+" · "+resourceLabel(row);
  return row.summary||row.action+" · "+resourceLabel(row);
 }
 return <main className="page-shell"><Card title="Audit History"><p className="muted">Read-only record of system changes and privileged actions.</p>{error?<p className="error-message">{error}</p>:rows.length?<div className="record-list">{rows.map(x=><article className="record-entry" key={x.id}><strong>{displaySummary(x)}</strong><span>{new Date(x.timestamp).toLocaleString()} · {x.result} · {x.actor_id||"System"}</span><small>{x.resource_id||""} {x.source||""}</small></article>)}</div>:<p>No Audit records yet.</p>}</Card></main>;
}
