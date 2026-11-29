import React,{useEffect,useState} from "react";
import {fetchVisibleContent} from "../../services/records.js";
import {useRegion} from "../../services/region.js";
import {PageSkeleton} from "../../components/page-skeleton/index.jsx";
import {useLanguage} from "../../services/language.js";
import {Card} from "../../elements/card/index.jsx";
export function GalleryPage(){
 const[rows,setRows]=useState([]),[loading,setLoading]=useState(true),[error,setError]=useState("");
 const region=useRegion(),{t}=useLanguage();
 useEffect(()=>{let active=true;if(region.loading)return;setLoading(true);setError("");fetchVisibleContent(region.slug).then(data=>{if(active)setRows(data.filter(item=>item.entity_type==="media"&&["Image","Video"].includes(item.file_type)&&item.signed_url));}).catch(()=>{if(active)setError(t("Content could not be loaded. Please try again later."));}).finally(()=>{if(active)setLoading(false);});return()=>{active=false;};},[region.slug,region.loading]);
 if(loading||region.loading)return <PageSkeleton variant="home-list"/>;
 return <main className="page-shell home-page"><div className="page-intro"><h1>{t("Gallery")}</h1></div><Card title={t("Gallery")} iconName="section-gallery">{error?<p className="error-message" role="alert">{error}</p>:rows.length?<div className="gallery-grid">{rows.map(item=><article className="gallery-card" key={item.id}>{item.file_type==="Video"?<video src={item.signed_url} controls playsInline preload="metadata"/>:<a href={item.signed_url} target="_blank" rel="noreferrer"><img src={item.signed_url} alt={item.name} loading="lazy"/></a>}<strong>{item.name}</strong>{item.description&&<p className="muted">{item.description}</p>}</article>)}</div>:<p className="muted">{t("No records yet.")}</p>}</Card></main>;
}
