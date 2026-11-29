import {PageSkeleton} from "../../../components/page-skeleton/index.jsx";
import React,{useEffect,useState} from "react";
import {Card} from "../../../elements/card/index.jsx";
import {supabase} from "../../../database/client.js";
import {entityTypes} from "../../../services/records.js";
import {Icon} from "../../../elements/icon/index.jsx";
const metricIcons={"What We Do":"metric-what-we-do","Related Products":"metric-related-products","Our Services":"editor-service","Our Products":"product-editor","Workshops":"metric-workshop","Technicians":"metric-technician","Contacts":"metric-contact","Photos":"metric-photos","Videos":"metric-videos","Icons":"metric-icons","Users":"metric-users","Roles":"metric-roles","Permissions":"metric-permissions","Relations":"metric-relations"};
const tables=[
 ...entityTypes.filter(x=>x.type!=="media").map(x=>({label:x.label,table:x.table})),
 {label:"Photos",table:"media",fileType:"Image"},
 {label:"Videos",table:"media",fileType:"Video"},
 {label:"Icons",table:"media",fileType:"Icon"},
 {label:"Users",table:"profiles"},
 {label:"Roles",table:"roles"},
 {label:"Permissions",table:"permissions"},
 {label:"Relations",table:"relations"}
];
export function DashboardOverview(){
 const[counts,setCounts]=useState({}),[loading,setLoading]=useState(true),[error,setError]=useState("");
 useEffect(()=>{let active=true;Promise.all(tables.map(async x=>{let query=supabase.from(x.table).select("id",{count:"exact",head:true});if(x.fileType)query=query.eq("file_type",x.fileType);const{count,error}=await query;if(error)throw error;return[x.label,count||0];})).then(v=>{if(active)setCounts(Object.fromEntries(v));}).catch(e=>{if(active)setError(e.message);}).finally(()=>{if(active)setLoading(false);});return()=>{active=false;};},[]);
 if(loading)return <PageSkeleton variant="dashboard"/>;
 return <main className="page-shell"><h1>Dashboard Overview</h1>{error&&<p className="error-message" role="alert">{error}</p>}<div className="page-grid">{Object.entries(counts).map(([label,count])=><Card key={label}><h2 className="card-title"><span>{label}</span><Icon name={metricIcons[label]||"metric-media"} size={20}/></h2><p className="metric-value">{count}</p></Card>)}</div></main>;
}
