import React,{useEffect,useMemo,useState} from "react";
import {Link} from "react-router-dom";
import {Card} from "../../elements/card/index.jsx";
import {fetchVisibleContent,entityTypes} from "../../services/records.js";
import {useRegion} from "../../services/region.js";
import {PageSkeleton} from "../../components/page-skeleton/index.jsx";
import {useLanguage} from "../../services/language.js";

const sections=[
 {type:"service",title:"Services",intro:"Buy and sell, setup and installation, repair and maintenance."},
 {type:"product",title:"Products",intro:"Explore devices, accessories and replacement parts."},
 {type:"workshop",title:"Workshops",intro:"Find a local servicing center, its location and available support."},
 {type:"technician",title:"Technicians",intro:"Meet technicians and review their listed skills."},
 {type:"contact",title:"Contact",intro:"Call a servicing center or open its saved map location."},
 {type:"media",title:"Media",intro:"Browse available images and shared media."}
];
function itemSummary(item,type){
 if(type==="workshop")return item.location||item.description||"Servicing center";
 if(type==="technician")return [item.skill,item.description].filter(Boolean).join(" · ")||"Technician";
 if(type==="contact")return item.type==="Map"?"Map location":item.value;
 return item.description||"";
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
  <span className="content-tile-type">{t("Contact")}</span>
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
  <section className="home-hero">
   <div className="home-hero-copy">
    <span className="eyebrow">THREE BROTHERS TECH HUB</span>
    <h1>{t("Technology services, products and support.")}</h1>
    <p>{t("Find repair and installation services, browse products and parts, explore workshops and technicians, and contact a service center.")}</p>
    <div className="action-row">
     <Link className="button button-primary button-medium" to="/home/list">{t("Explore all content")}</Link>
     <Link className="button button-quiet button-medium" to="/account/login">{t("Account")}</Link>
    </div>
   </div>
   <div className="home-hero-mark" aria-hidden="true"><span>3B</span><small>TECH HUB</small></div>
  </section>
  {error&&<p className="error-message" role="alert">{error}</p>}
  {sections.map(section=>{
   const items=rows.filter(row=>row.entity_type===section.type);
   const contactSection=section.type==="contact";
   const hasItems=contactSection?contactGroups.length>0:items.length>0;
   if(!hasItems)return null;
   const count=contactSection?contactGroups.length:items.length;
   const visible=contactSection?contactGroups.slice(0,4):(items.length>4?items.slice(0,4):items);
   return <section className="home-section" key={section.type}>
    <div className="home-section-heading">
     <div><span className="eyebrow">{t(section.title)}</span><p>{t(section.intro)}</p></div>
     <Link to={"/home/list?type="+section.type}>{t("View all")} ({count})</Link>
    </div>
    <div className="content-grid">
     {contactSection
      ?visible.map(group=><ContactTile key={group.name} group={group}/>)
      :visible.map(item=><RecordTile key={item.id} item={item} type={section.type}/>)}
     {count>visible.length&&<Link className="content-tile content-tile-more" to={"/home/list?type="+section.type}><strong>{t("View all")} {t(section.title).toLowerCase()}</strong><span>{count} {t("results")}</span></Link>}
    </div>
   </section>;
  })}
  {!rows.length&&!error&&<Card title={t("Welcome")}><p className="muted">{t("No public content is currently available for this region.")}</p></Card>}
 </main>;
}
