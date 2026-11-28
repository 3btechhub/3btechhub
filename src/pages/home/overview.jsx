import React,{useEffect,useMemo,useState} from "react";
import {Link} from "react-router-dom";
import {fetchVisibleContent} from "../../services/records.js";
import {useRegion} from "../../services/region.js";
import {PageSkeleton} from "../../components/page-skeleton/index.jsx";
import {useLanguage} from "../../services/language.js";
import {Icon} from "../../elements/icon/index.jsx";
import {MediaIcon} from "../../components/media-uploader/media-icon.jsx";

const HOME_SECTION_PREVIEW_LIMIT=4;
const sections=[
 {type:"service",title:"Services"},
 {type:"product",title:"Products"},
 {type:"workshop",title:"Workshop"},
 {type:"technician",title:"Technicians"},
 {type:"contact",title:"Contacts"},\n {type:"gallery",title:"Gallery"}
];

function itemSummary(item,type){
 if(type==="workshop")return item.location||"";
 if(type==="technician")return item.skill||"";
 return "";
}

function RecordTile({item,type}){
 const{t}=useLanguage();
 return <Link className="content-tile" to={"/home/detail?type="+type+"&id="+item.id} aria-label={t("Open")+" "+item.name}>
  <span className="content-tile-title"><strong>{item.name}</strong>{item.icon_url&&<MediaIcon src={item.icon_url}/>}</span>
  {itemSummary(item,type)&&<span className="content-tile-summary">{itemSummary(item,type)}</span>}
 </Link>;
}

function GalleryTile({item}){\n const{t}=useLanguage();\n return <Link className="gallery-tile" to={"/gallery?media="+item.id} aria-label={t("Open")+" "+item.name}>\n  {item.file_type==="Video"?<video src={item.signed_url} muted playsInline preload="metadata"/>:<img src={item.signed_url} alt={item.name} loading="lazy"/>}\n  <strong>{item.name}</strong>\n </Link>;\n}\n\nfunction ContactTile({group}){
 const{t}=useLanguage();
 const phone=group.items.find(item=>item.type==="Phone Number");
 const map=group.items.find(item=>item.type==="Map");
 const primary=phone||map||group.items[0];
 return <article className="content-tile contact-tile">
  <Link className="contact-record-link" to={"/home/detail?type=contact&id="+primary.id}>
   <span className="content-tile-title"><strong>{group.name}</strong>{primary.icon_url&&<MediaIcon src={primary.icon_url}/>}</span>
  </Link>
  <div className="contact-shortcuts">
   {phone&&<a className="button button-primary button-small" href={"tel:"+phone.value}>{t("Call")}</a>}
   {map&&<a className="button button-quiet button-small" href={map.value} target="_blank" rel="noreferrer">{t("Open map")}</a>}
  </div>
 </article>;
}

export function HomeOverview(){
 const[rows,setRows]=useState([]),[loading,setLoading]=useState(true),[error,setError]=useState("");
 const region=useRegion(),{t}=useLanguage();
 useEffect(()=>{
  let active=true;
  if(region.loading)return;
  setLoading(true);setError("");
  fetchVisibleContent(region.slug).then(data=>{if(active)setRows(data);})
   .catch(()=>{if(active)setError(t("Content could not be loaded. Please try again later."));})
   .finally(()=>{if(active)setLoading(false);});
  return()=>{active=false;};
 },[region.slug,region.loading]);
 const contactGroups=useMemo(()=>{
  const groups=new Map();
  rows.filter(row=>row.entity_type==="contact").forEach(item=>{
   const key=item.name||"Contact";
   if(!groups.has(key))groups.set(key,{name:key,items:[]});
   groups.get(key).items.push(item);
  });
  return [...groups.values()];
 },[rows]);
 if(loading||region.loading)return <PageSkeleton variant="home-overview"/>;
 return <main className="page-shell home-page">
  <section className="home-hero home-hero-premium" aria-labelledby="home-intro-title">
   <div className="home-hero-copy">
    <h1 id="home-intro-title"><span className="home-hero-brand-mark">3B</span><span className="home-hero-brand-name">TECH HUB</span></h1>
    <span className="home-hero-rule" aria-hidden="true"/>
    <p className="home-intro-tagline">{t("Technology Services & Marketplace")}</p>
   </div>
  </section>
  {error&&<p className="error-message" role="alert">{error}</p>}
  {sections.map(section=>{
   const items=rows.filter(row=>row.entity_type===section.type);
   const contactSection=section.type==="contact";
   const source=contactSection?contactGroups:items;
   const visible=source.slice(0,HOME_SECTION_PREVIEW_LIMIT);
   return <section className="home-section" key={section.type}>
    <div className="home-section-heading">
     <h2><Link className="home-section-title-link" to={"/home/list?type="+section.type}><span>{t(section.title)}</span><Icon name={`section-${section.type==="contact"?"contacts":section.type==="workshop"?"workshop":section.type==="technician"?"technicians":section.type+"s"}`} size={22}/></Link></h2>
    </div>
    {source.length?<div className="content-grid">
     {contactSection
      ?visible.map(group=><ContactTile key={group.name} group={group}/>)
      :gallerySection?visible.map(item=><GalleryTile key={item.id} item={item}/>)\n      :visible.map(item=><RecordTile key={item.id} item={item} type={section.type}/>)}
    </div>:<p className="muted">{t("No records yet.")}</p>}
   </section>;
  })}
 </main>;
}
