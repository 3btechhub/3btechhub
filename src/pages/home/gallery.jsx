import React,{useEffect,useMemo,useState} from "react";
import {fetchVisibleContent} from "../../services/records.js";
import {useRegion} from "../../services/region.js";
import {PageSkeleton} from "../../components/page-skeleton/index.jsx";
import {useLanguage} from "../../services/language.js";
import {usePublicListControls} from "../../services/public-list-controls.js";
import {Card} from "../../elements/card/index.jsx";
import {ImagePreviewer} from "../../components/image-previewer/index.jsx";
import {VideoPlayer} from "../../components/video-player/index.jsx";
export function GalleryPage(){
 const[rows,setRows]=useState([]),[loading,setLoading]=useState(true),[error,setError]=useState("");
 const[filter,setFilter]=useState("All"),[sort,setSort]=useState("newest");
 const region=useRegion(),{t}=useLanguage(),controls=usePublicListControls();
 useEffect(()=>{let active=true;if(region.loading)return;setLoading(true);setError("");fetchVisibleContent(region.slug).then(data=>{if(active)setRows(data.filter(item=>item.entity_type==="media"&&["Image","Video"].includes(item.file_type)&&item.signed_url));}).catch(()=>{if(active)setError(t("Content could not be loaded. Please try again later."));}).finally(()=>{if(active)setLoading(false);});return()=>{active=false;};},[region.slug,region.loading]);
 const visible=useMemo(()=>{let result=controls.filter?rows.filter(item=>filter==="All"||(filter==="Photos"&&item.file_type==="Image")||(filter==="Videos"&&item.file_type==="Video")):[...rows];if(controls.sort)result.sort((a,b)=>sort==="oldest"?new Date(a.created_at||0)-new Date(b.created_at||0):new Date(b.created_at||0)-new Date(a.created_at||0));return result;},[rows,filter,sort,controls.filter,controls.sort]);
 if(loading||region.loading)return <PageSkeleton variant="home-list"/>;
 return <main className="page-shell home-page"><div className="page-intro"><h1>{t("Gallery")}</h1></div><Card title={t("Gallery")} iconName="section-gallery">
  {(controls.filter||controls.sort)&&<div className="media-tabs" role="group" aria-label={t("Gallery controls")}>{controls.filter&&["All","Photos","Videos"].map(item=><button key={item} type="button" className={"button button-small "+(filter===item?"button-primary":"button-quiet")} aria-pressed={filter===item} onClick={()=>setFilter(item)}>{t(item)}</button>)}{controls.sort&&<label className="directory-filter"><span className="directory-control-label">{t("Sort")}</span><select className="input input-medium" value={sort} onChange={event=>setSort(event.target.value)} aria-label={t("Sort gallery")}><option value="newest">{t("Newest")}</option><option value="oldest">{t("Oldest")}</option></select></label>}</div>}
  {error?<p className="error-message" role="alert">{error}</p>:visible.length?<div className="gallery-grid">{visible.map(item=><article className="gallery-card" key={item.id}>{item.file_type==="Video"?<VideoPlayer src={item.signed_url} controls playsInline preload="metadata"/>:<a href={item.signed_url} target="_blank" rel="noreferrer"><ImagePreviewer src={item.signed_url} alt={item.name}/></a>}<strong>{item.name}</strong>{item.description&&<p className="muted">{item.description}</p>}</article>)}</div>:<p className="muted">{t("No records yet.")}</p>}
 </Card></main>;
}
