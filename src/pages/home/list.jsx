import React,{useEffect,useMemo,useState} from "react";
import {Link,useSearchParams} from "react-router-dom";
import {Card} from "../../elements/card/index.jsx";
import {fetchVisibleContent,entityTypes} from "../../services/records.js";
import {useRegion} from "../../services/region.js";
import {PageSkeleton} from "../../components/page-skeleton/index.jsx";

export function HomeList(){
 const[params,setParams]=useSearchParams();
 const selectedType=params.get("type")||"all";
 const[search,setSearch]=useState("");
 const[rows,setRows]=useState([]),[loading,setLoading]=useState(true),[error,setError]=useState("");
 const region=useRegion();
 useEffect(()=>{
  let active=true;
  if(region.loading)return;
  setLoading(true);setError("");
  fetchVisibleContent(region.slug).then(data=>{if(active)setRows(data);})
   .catch(()=>{if(active)setError("Content could not be loaded. Please try again later.");})
   .finally(()=>{if(active)setLoading(false);});
  return()=>{active=false;};
 },[region.slug,region.loading]);
 const filtered=useMemo(()=>rows.filter(row=>(selectedType==="all"||row.entity_type===selectedType)&&
  (row.name||"").toLowerCase().includes(search.trim().toLowerCase())),[rows,selectedType,search]);
 if(loading||region.loading)return <PageSkeleton variant="home-list"/>;
 return <main className="page-shell home-page">
  <div className="page-intro"><span className="eyebrow">DIRECTORY</span><h1>Explore 3B TECH HUB</h1><p>Browse services, products, workshops, technicians and contact details available for your region.</p></div>
  <Card title="Browse content">
   <div className="directory-controls">
    <input className="input input-medium" type="search" placeholder="Search by name…" value={search} onChange={e=>setSearch(e.target.value)} aria-label="Search content"/>
    <select className="input input-medium" value={selectedType} onChange={e=>setParams(e.target.value==="all"?{}:{type:e.target.value})} aria-label="Filter content type">
     <option value="all">All content</option>
     {entityTypes.map(x=><option key={x.type} value={x.type}>{x.label}</option>)}
    </select>
   </div>
   <div className="directory-summary"><span>{filtered.length} {filtered.length===1?"result":"results"}</span><Link to="/home/overview">Back to Home</Link></div>
   {error?<p className="error-message" role="alert">{error}</p>:filtered.length?
    <div className="content-grid">{filtered.map(row=><Link className="content-tile" key={row.entity_type+row.id} to={"/home/detail?type="+row.entity_type+"&id="+row.id}>
     <span className="content-tile-type">{entityTypes.find(x=>x.type===row.entity_type)?.label||row.entity_type}</span>
     <strong>{row.name}</strong>
     <span className="content-tile-summary">{row.location||row.skill||row.description||row.type||row.slug||""}</span>
    </Link>)}</div>
    :<p className="muted">No matching public content was found for this Role and Region.</p>}
  </Card>
 </main>;
}
