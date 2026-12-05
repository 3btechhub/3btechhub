import {PageSkeleton} from "../components/page-skeleton/index.jsx";
import React,{useEffect,useState} from "react";
import {Link} from "react-router-dom";
import {Card} from "../elements/card/index.jsx";
import {supabase} from "../database/client.js";
import {Icon} from "../elements/icon/index.jsx";
import {useLanguage} from "../services/language.js";
const modules=[
 {label:"Audit",table:"Audit",icon:"audit-history",path:"/dashboard/audit"},
 {label:"Region",table:"Region",icon:"field-region",path:"/dashboard/region"},
 {label:"Language",table:"Language",icon:"card-language",path:"/dashboard/language"},
 {label:"Theme",table:"Theme",icon:"nav-theme",path:"/dashboard/theme"},
 {label:"Setting",table:"Setting",icon:"dash-settings",path:"/dashboard/setting"},
 {label:"Relation",table:"Relation",icon:"content-browser",path:"/dashboard/relation"},
 {label:"Service Category",table:"Service Category",icon:"section-service-category",path:"/dashboard/service-category"},
 {label:"Product Category",table:"Product Category",icon:"field-category",path:"/dashboard/product-category"},
 {label:"Product",table:"Product",icon:"section-product",path:"/dashboard/product"},
 {label:"Workshop",table:"Workshop",icon:"dash-workshop",path:"/dashboard/workshop"},
 {label:"Technician",table:"Technician",icon:"dash-technician",path:"/dashboard/technician"},
 {label:"Gallery",table:"Gallery",icon:"section-gallery",path:"/dashboard/gallery"},
 {label:"Photo",table:"Photo",icon:"dash-photos",path:"/dashboard/photo"},
 {label:"Video",table:"Video",icon:"dash-videos",path:"/dashboard/video"},
 {label:"Icon",table:"Icon",icon:"dash-icons",path:"/dashboard/icon"},
 {label:"User",table:"User",icon:"dash-user",path:"/dashboard/user"},
 {label:"Role",table:"Role",icon:"dash-role",path:"/dashboard/role"},
 {label:"Permission",table:"Permission",icon:"dash-permission",path:"/dashboard/permission"}
];
export function Dashboard(){
 const[counts,setCounts]=useState({}),[loading,setLoading]=useState(true),[error,setError]=useState(""),{t}=useLanguage();
 useEffect(()=>{
  let active=true;
  async function load(){
   const results=await Promise.all(modules.map(async item=>{const result=await supabase.from(item.table).select("id",{count:"exact",head:true});return{label:item.label,count:result.count||0,error:result.error};}));
   const failed=results.filter(item=>item.error);
   if(!active)return;
   setCounts(Object.fromEntries(results.map(item=>[item.label,item.count])));
   if(failed.length)setError("Some Dashboard information could not be loaded: "+(failed[0]?.error?.message||"Unknown error"));
   setLoading(false);
  }
  load().catch(err=>{if(active){setError(err.message||"Dashboard data could not be loaded.");setLoading(false);}});
  return()=>{active=false;};
 },[]);
 if(loading)return <PageSkeleton variant="dashboard"/>;
 return <main className="page-shell"><h1>{t("Overview")}</h1>{error&&<p className="error-message" role="alert">{error}</p>}<section className="dashboard-summary"><div className="page-grid">{modules.map(item=><Link key={item.label} to={item.path} className="dashboard-module-link"><Card><h3 className="card-title"><span>{t(item.label)}</span><Icon name={item.icon} size={20}/></h3><p className="metric-value">{counts[item.label]??0}</p></Card></Link>)}</div></section></main>;
}
