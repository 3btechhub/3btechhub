import {PageSkeleton} from "../../../components/page-skeleton/index.jsx";
import React,{useEffect,useState} from "react";
import {Card} from "../../../elements/card/index.jsx";
import {supabase} from "../../../database/client.js";
import {Icon} from "../../../elements/icon/index.jsx";
import {useLanguage} from "../../../services/language.js";
const tables=[
 {label:"Audit",table:"Audit",icon:"audit-history"},
 {label:"Icon",table:"Icon",icon:"dash-icons"},
 {label:"Photo",table:"Photo",icon:"dash-photos"},
 {label:"Video",table:"Video",icon:"dash-videos"},
 {label:"Region",table:"Region",icon:"field-region"},
 {label:"Language",table:"Language",icon:"card-language"},
 {label:"Theme",table:"Theme",icon:"nav-theme"},
 {label:"Setting",table:"Setting",icon:"dash-settings"},
 {label:"What We Do",table:"What We Do",icon:"section-what-we-do"},
 {label:"Product Category",table:"Product Category",icon:"section-related-products"},
 {label:"Our Products",table:"Our Products",icon:"section-related-products"},
 {label:"Workshops",table:"Workshops",legacyTable:"Our Workshops",icon:"section-workshop"},
 {label:"Technicians",table:"Technicians",legacyTable:"Our Technicians",icon:"section-technicians"},
 {label:"Gallery",table:"Gallery",icon:"section-gallery"},
 {label:"Contact",table:"Contact",icon:"dash-contact"},
 {label:"User",table:"User",icon:"dash-user"},
 {label:"Role",table:"Role",icon:"dash-role"},
 {label:"Permission",table:"Permission",icon:"dash-permission"}
];
export function DashboardOverview(){
 const[counts,setCounts]=useState({}),[loading,setLoading]=useState(true),[error,setError]=useState(""),{t}=useLanguage();
 useEffect(()=>{let active=true;Promise.all(tables.map(async item=>{let result=await supabase.from(item.table).select("id",{count:"exact",head:true});if(result.error&&item.legacyTable)result=await supabase.from(item.legacyTable).select("id",{count:"exact",head:true});if(result.error)throw result.error;return[item.label,result.count||0];})).then(values=>{if(active)setCounts(Object.fromEntries(values));}).catch(err=>{if(active)setError(err.message||"Dashboard data could not be loaded.");}).finally(()=>{if(active)setLoading(false);});return()=>{active=false;};},[]);
 if(loading)return <PageSkeleton variant="dashboard"/>;
 return <main className="page-shell"><h1>{t("Dashboard")}</h1>{error&&<p className="error-message" role="alert">{error}</p>}<div className="page-grid">{tables.map(item=><Card key={item.label}><h2 className="card-title"><span>{t(item.label)}</span><Icon name={item.icon} size={20}/></h2><p className="metric-value">{counts[item.label]??0}</p></Card>)}</div></main>;
}