import {PageSkeleton} from "../../../components/page-skeleton/index.jsx";
import React,{useEffect,useState} from "react";
import {Card} from "../../../elements/card/index.jsx";
import {supabase} from "../../../database/client.js";
import {entityTypes} from "../../../services/records.js";
import {Icon} from "../../../elements/icon/index.jsx";
const metricIcons={"Audit":"audit-history","Media":"metric-media","Icon":"metric-icons","Region":"field-region","Language":"card-language","Theme":"nav-theme","Setting":"dash-settings","Service":"metric-what-we-do","Product":"metric-related-products","Workshop":"metric-workshop","Technician":"metric-technician","Gallery":"metric-media","User":"metric-users","Role":"metric-roles","Permission":"metric-permissions"};
const tables=[
 {label:"Audit",table:"Audit"},
 {label:"Media",table:"Media"},
 {label:"Icon",table:"Icon"},
 {label:"Region",table:"Region"},
 {label:"Language",table:"Language"},
 {label:"Theme",table:"Theme"},
 {label:"Setting",table:"Setting"},
 {label:"Service",table:"Service"},
 {label:"Product",table:"Product"},
 {label:"Workshop",table:"Workshop"},
 {label:"Technician",table:"Technician"},
 {label:"Gallery",table:"Gallery"},
 {label:"User",table:"User"},
 {label:"Role",table:"Role"},
 {label:"Permission",table:"Permission"}
];
export function DashboardOverview(){
 const[counts,setCounts]=useState({}),[loading,setLoading]=useState(true),[error,setError]=useState("");
 useEffect(()=>{let active=true;Promise.all(tables.map(async x=>{let query=supabase.from(x.table).select("id",{count:"exact",head:true});if(x.fileType)query=query.eq("file_type",x.fileType);const{count,error}=await query;if(error)throw error;return[x.label,count||0];})).then(v=>{if(active)setCounts(Object.fromEntries(v));}).catch(e=>{if(active)setError(e.message);}).finally(()=>{if(active)setLoading(false);});return()=>{active=false;};},[]);
 if(loading)return <PageSkeleton variant="dashboard"/>;
 return <main className="page-shell"><h1>Dashboard Overview</h1>{error&&<p className="error-message" role="alert">{error}</p>}<div className="page-grid">{Object.entries(counts).map(([label,count])=><Card key={label}><h2 className="card-title"><span>{label}</span><Icon name={metricIcons[label]||"metric-media"} size={20}/></h2><p className="metric-value">{count}</p></Card>)}</div></main>;
}
