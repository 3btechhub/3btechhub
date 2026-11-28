import React,{useEffect,useMemo,useState} from "react";
import {Link,useSearchParams} from "react-router-dom";
import {Card} from "../../elements/card/index.jsx";
import {fetchVisibleContent,entityTypes} from "../../services/records.js";
import {useRegion} from "../../services/region.js";
import {PageSkeleton} from "../../components/page-skeleton/index.jsx";
import {useLanguage} from "../../services/language.js";
import {Icon} from "../../elements/icon/index.jsx";
import {MediaIcon} from "../../components/media-uploader/media-icon.jsx";
export function HomeList({fixedType=null}){
 const[params,setParams]=useSearchParams(),selectedType=fixedType||params.get("type")||"all";
 const[search,setSearch]=useState(params.get("q")||"");
 const[rows,setRows]=useState([]),[loading,setLoading]=useState(true),[error,setError]=useState("");
 const region=useRegion(),{t}=useLanguage(),pageTitle=entityTypes.find(x=>x.type===selectedType)?.label;
 useEffect(()=>{setSearch(params.get("q")||"");},[params]);
 useEffect(()=>{let active=true;if(region.loading)return;setLoading(true);setError("");
 fetchVisibleContent(region.slug).then(data=>{if(active)setRows(data);}).catch(()=>{if(active)setError(t("Content could not be loaded. Please try again later."));}).finally(()=>{if(active)setLoading(false);});
 return()=>{active=false;};},[region.slug,region.loading]);
 const filtered=useMemo(()=>rows.filter(row=>(selectedType==="all"||row.entity_type===selectedType)&&(row.name||"").toLowerCase().includes(search.trim().toLowerCase())),[rows,selectedType,search]);
 const updateParams=(q,type=selectedType)=>{const next={};if(type!=="all"&&!fixedType)next.type=type;if(q.trim())next.q=q.trim();setParams(next,{replace:true});};
 if(loading||region.loading)return <PageSkeleton variant="home-list"/>;
 return <main className="page-shell home-page home-list-page"><div className="page-intro"><Link to="/home/overview" className="list-back-link">← {t("Home")}</Link><h1>{t(fixedType?pageTitle||"Explore 3B TECH HUB":"Explore 3B TECH HUB")}</h1></div>
 <Card className="directory-card"><div className="directory-controls"><label className="directory-search"><Icon name="search" size={18}/><input className="input input-medium" type="search" placeholder={t("Search by name…")} value={search} onChange={e=>{setSearch(e.target.value);updateParams(e.target.value);}} aria-label={t("Search content")}/>{search&&<button className="directory-clear" type="button" onClick={()=>{setSearch("");updateParams("");}} aria-label={t("Clear search")}><Icon name="close" size={16}/></button>}</label>
 {!fixedType&&<label className="directory-filter"><Icon name="filter" size={18}/><select className="input input-medium" value={selectedType} onChange={e=>updateParams(search,e.target.value)} aria-label={t("Filter content type")}><option value="all">{t("All content")}</option>{entityTypes.map(x=><option key={x.type} value={x.type}>{t(x.label)}</option>)}</select></label>}</div>
 <div className="directory-summary" aria-live="polite"><span>{filtered.length} {t(filtered.length===1?"result":"results")}</span></div>
 {error?<div className="directory-state" role="alert"><p>{error}</p></div>:rows.length===0?<p className="directory-state muted">{t("No public content is available yet.")}</p>:filtered.length===0?<p className="directory-state muted">{t("No matching content. Try another search or filter.")}</p>:<div className="content-grid">{filtered.map(row=><Link className="content-tile content-tile-minimal" key={row.entity_type+row.id} to={"/home/detail?type="+encodeURIComponent(row.entity_type)+"&id="+encodeURIComponent(row.id)} aria-label={row.name}><span className="content-tile-title"><strong>{row.name}</strong>{row.icon_url&&<MediaIcon src={row.icon_url} size={28}/>}</span></Link>)}</div>}</Card></main>;
}