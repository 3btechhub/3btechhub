import React,{useEffect,useMemo,useState} from "react";
import {useSearchParams} from "react-router-dom";
import {fetchVisibleContent} from "../../services/records.js";
import {useRegion} from "../../services/region.js";
import {PageSkeleton} from "../../components/page-skeleton/index.jsx";
import {useLanguage} from "../../services/language.js";
import {Card} from "../../elements/card/index.jsx";

export function GalleryPage(){
 const[rows,setRows]=useState([]),[loading,setLoading]=useState(true),[error,setError]=useState("");
 const[params,setParams]=useSearchParams(),region=useRegion(),{t}=useLanguage();
 const filter=params.get("type")||"All",selected=params.get("media");
 useEffect(()=>{let active=true;if(region.loading)return;setLoading(true);setError("");fetchVisibleContent(region.slug).then(data=>{if(active)setRows(data.filter(item=>item.entity_type==="media"&&["Image","Video"].includes(item.file_type)&&item.signed_url));}).catch(()=>{if(active)setError(t("Content could not be loaded. Please try again later."));}).finally(()=>{if(active)setLoading(false);});return()=>{active=false;};},[region.slug,region.loading]);
 const visible=useMemo(()=>rows.filter(item=>filter==="All"||(filter==="Photos"&&item.file_type==="Image")||(filter==="Videos"&&item.file_type==="Video")),[rows,filter]);
 if(loading||region.loading)return <PageSkeleton variant="home-list"/>;
 return <main className="page-shell home-page"><div className="page-intro"><h1>{t("Gallery")}</h1></div><Card title={t("Gallery")} iconName="section-gallery">
  <div className="media-tabs" role="group" aria-label={t("Filter gallery")}>{["All","Photos","Videos"].map(item=><button key={item} type="button" className={"button button-small "+(filter===item?"button-primary":"button-quiet")} aria-pressed={filter===item} onClick={()=>setParams(item==="All"?{}:{type:item})}>{t(item)}</button>)}</div>
  {error?<p className="error-message" role="alert">{error}</p>:visible.length?<div className="gallery-grid">{visible.map(item=><article className={"gallery-card"+(selected===item.id?" gallery-card-selected":"")} key={item.id}>{item.file_type==="Video"?<video src={item.signed_url} controls playsInline preload="metadata"/>:<a href={item.signed_url} target="_blank" rel="noreferrer"><img src={item.signed_url} alt={item.name} loading="lazy"/></a>}<strong>{item.name}</strong>{item.description&&<p className="muted">{item.description}</p>}</article>)}</div>:<p className="muted">{t("No records yet.")}</p>}
 </Card></main>;
}
