import {PageSkeleton} from "../components/page-skeleton/index.jsx";
import React,{useEffect,useState} from "react";
import {Card} from "../elements/card/index.jsx";
import {supabase} from "../database/client.js";
import {Icon} from "../elements/icon/index.jsx";
import {useLanguage} from "../services/language.js";

const modules=[
 {label:"Audit",table:"Audit",icon:"audit-history"},
 {label:"Icon",table:"Icon",icon:"dash-icons"},
 {label:"Photo",table:"Photo",icon:"dash-photos"},
 {label:"Video",table:"Video",icon:"dash-videos"},
 {label:"Region",table:"Region",icon:"field-region"},
 {label:"Language",table:"Language",icon:"card-language"},
 {label:"Theme",table:"Theme",icon:"nav-theme"},
 {label:"Setting",table:"Setting",icon:"dash-settings"},
 {label:"What We Do",table:"What We Do",icon:"what-we-do-editor"},
 {label:"Product Category",table:"Product Category",icon:"field-category"},
 {label:"Our Products",table:"Our Products",icon:"our-products-editor"},
 {label:"Workshops",table:"Workshop",icon:"dash-workshop"},
 {label:"Technicians",table:"Technician",icon:"dash-technician"},
 {label:"Gallery",table:"Gallery",icon:"section-gallery"},
 {label:"Contact",table:"Contact",icon:"contact"},
 {label:"User",table:"User",icon:"dash-user"},
 {label:"Role",table:"Role",icon:"dash-role"},
 {label:"Permission",table:"Permission",icon:"dash-permission"}
];
export function Dashboard(){
 const[counts,setCounts]=useState({}),[activities,setActivities]=useState([]),[loading,setLoading]=useState(true),[error,setError]=useState(""),[health,setHealth]=useState("Checking"),{t}=useLanguage();
 useEffect(()=>{
  let active=true;
  async function load(){
   const results=await Promise.all(modules.map(async item=>{const result=await supabase.from(item.table).select("id",{count:"exact",head:true});return{label:item.label,count:result.count||0,error:result.error};}));
   const failed=results.filter(item=>item.error);
   const audit=await supabase.from("Audit").select("id,action,module,event_at,summary").order("event_at",{ascending:false}).limit(5);
   if(!active)return;
   setCounts(Object.fromEntries(results.map(item=>[item.label,item.count])));
   setActivities(audit.data||[]);
   setHealth(failed.length===0&&!audit.error?"Connected":"Needs attention");
   if(failed.length||audit.error)setError("Some Dashboard information could not be loaded: "+(failed[0]?.error?.message||audit.error?.message||"Unknown error"));
   setLoading(false);
  }
  load().catch(err=>{if(active){setError(err.message||"Dashboard data could not be loaded.");setHealth("Needs attention");setLoading(false);}});
  return()=>{active=false;};
 },[]);
 if(loading)return <PageSkeleton variant="dashboard"/>;
 return <main className="page-shell"><h1>{t("Dashboard")}</h1><Card title="Website Health Status"><p className={health==="Connected"?"success-message":"error-message"}>{health}</p></Card>{error&&<p className="error-message" role="alert">{error}</p>}<section className="dashboard-summary"><h2>{t("Overview")}</h2><div className="page-grid">{modules.map(item=><Card key={item.label}><h3 className="card-title"><span>{t(item.label)}</span><Icon name={item.icon} size={20}/></h3><p className="metric-value">{counts[item.label]??0}</p></Card>)}</div></section><Card title="Recent Activities">{activities.length?<div className="record-list">{activities.map(item=><div className="record-row" key={item.id}><strong>{item.summary||item.action}</strong><span>{item.module||"—"} · {item.event_at?new Date(item.event_at).toLocaleString():""}</span></div>)}</div>:<p className="muted">No recent activities recorded.</p>}</Card></main>;
}
