import React,{useEffect,useMemo,useState} from "react";
import {Link} from "react-router-dom";
import {fetchVisibleContent,entityTypes} from "../../services/records.js";
import {useRegion} from "../../services/region.js";
import {PageSkeleton} from "../../components/page-skeleton/index.jsx";
import {useLanguage} from "../../services/language.js";

const HOME_SECTION_PREVIEW_LIMIT=4;

const sections=[
 {type:"service",title:"Services"},
 {type:"product",title:"Products"},
 {type:"workshop",title:"Workshop"},
 {type:"technician",title:"Technicians"},
 {type:"contact",title:"Contacts"}
];
function itemSummary(item,type){
 if(type==="workshop")return item.location||"";
 if(type==="technician")return item.skill||"";
 return "";
}
function RecordTile({item,type}){
 const{t}=useLanguage();
 return <Link className="content-tile" to={"/home/detail?type="+type+"&id="+item.id}>
  <span className="content-tile-type">{t(entityTypes.find(x=>x.type===type)?.label||type)}</span>
  <strong>{item.name}</strong>
  {itemSummary(item,type)&&<span className="content-tile-summary">{itemSummary(item,type)}</span>}
  <span className="content-tile-open">{t("View details")} →</span>
 </Link>;
}
function ContactTile({group}){
 const{t}=useLanguage();
 const phone=group.items.find(item=>item.type==="Phone Number");
 const whatsapp=group.items.find(item=>item.type==="WhatsApp");
 const map=group.items.find(item=>item.type==="Map");
 const primary=phone||map||group.items[0];
 return <article className="content-tile contact-tile">
  <span className="content-tile-type">{t("Contacts")}</span>
  <strong>{group.name}</strong>
  <div className="contact-shortcuts">
   {phone&&<a className="button button-primary button-small" href={"tel:"+phone.value}>{t("Call")} {phone.value}</a>}
   {whatsapp&&<a className="button button-quiet button-small" href={"https://wa.me/"+whatsapp.value.replace(/[^0-9]/g,"")} target="_blank" rel="noreferrer">{t("WhatsApp")}</a>}
   {map&&<a className="button button-quiet button-small" href={map.value} target="_blank" rel="noreferrer">{t("Open map")}</a>}
  </div>
  {primary&&<Link className="contact-detail-link" to={"/home/detail?type=contact&id="+primary.id}>{t("Contact details")} →</Link>}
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
   const hasItems=contactSection?contactGroups.length>0:items.length>0;
   const count=contactSection?contactGroups.length:items.length;
   const visible=contactSection
    ?contactGroups.slice(0,HOME_SECTION_PREVIEW_LIMIT)
    :items.slice(0,HOME_SECTION_PREVIEW_LIMIT);
   return <section className="home-section" key={section.type}>
    <div className="home-section-heading">
     <div><span className="eyebrow">{t(section.title)}</span></div>
     <Link to={"/home/list?type="+section.type}>{t("View all")} ({count})</Link>
    </div>
    {hasItems?<div className="content-grid">
     {contactSection
      ?visible.map(group=><ContactTile key={group.name} group={group}/>)
      :visible.map(item=><RecordTile key={item.id} item={item} type={section.type}/>)}
     {count>visible.length&&<Link className="content-tile content-tile-more" to={"/home/list?type="+section.type}><strong>{t("View all")} {t(section.title).toLowerCase()}</strong><span>{count} {t("results")}</span></Link>}
    </div>:<p className="muted">{t("No records yet.")}</p>}
   </section>;
  })}
 </main>;
}
