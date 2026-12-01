import {PageSkeleton} from "../../../components/page-skeleton/index.jsx";
import React,{useEffect,useState} from "react";
import {Card} from "../../../elements/card/index.jsx";
import {supabase} from "../../../database/client.js";

export function AuditPage(){
 const[rows,setRows]=useState([]),[loading,setLoading]=useState(true),[error,setError]=useState("");
 useEffect(()=>{
  let active=true;
  Promise.all([
   supabase.from("Audit").select("id,actor_id,action,resource_type,resource_id,timestamp,result,summary,source").order("timestamp",{ascending:false}).limit(200)
  ]).then(([auditResult])=>{
   if(!active)return;
   if(auditResult.error)setError(auditResult.error.message||"Audit records could not be loaded.");
   else{
    setRows(auditResult.data||[]);
   }
   setLoading(false);
  });
  return()=>{active=false;};
 },[]);
 if(loading)return <PageSkeleton variant="form"/>;
 function resourceLabel(row){
  if(["service","services","what_we_do"].includes(row.resource_type))return "Service";
  if(["product","products","related_products","our_products"].includes(row.resource_type))return "Product";
  return row.resource_type;
 }
 function displaySummary(row){
  if(["service","services","what_we_do","product","products","related_products","our_products"].includes(row.resource_type))return row.action+" · "+resourceLabel(row);
  return row.summary||row.action+" · "+resourceLabel(row);
 }
 return <main className="page-shell"><Card title="Audit History"><p className="muted">Read-only record of system changes and privileged actions.</p>{error?<p className="error-message">{error}</p>:rows.length?<div className="record-list">{rows.map(x=><article className="record-entry" key={x.id}><strong>{displaySummary(x)}</strong><span>{new Date(x.timestamp).toLocaleString()} · {x.result} · {x.actor_id||"System"}</span><small>{x.resource_id||""} {x.source||""}</small></article>)}</div>:<p>No Audit records yet.</p>}</Card></main>;
}
