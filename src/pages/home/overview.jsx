import React,{useEffect,useState} from "react";
import {Link} from "react-router-dom";
import {Card} from "../../elements/card/index.jsx";
import {fetchVisibleContent,entityTypes} from "../../services/records.js";
import {useRegion} from "../../services/region.js";
import {PageSkeleton} from "../../components/page-skeleton/index.jsx";
import {useLanguage} from "../../services/language.js";

const sections=[
 {type:"service",title:"Services",intro:"Buy and sell, setup and installation, repair and maintenance."},
 {type:"workshop",title:"Workshops",intro:"Find a local servicing center and its available support."},
 {type:"product",title:"Products",intro:"Explore devices, accessories and replacement parts."},
 {type:"technician",title:"Technicians",intro:"Meet technicians and review their skills."},
 {type:"contact",title:"Contact",intro:"Phone and location information for available workshops."},
 {type:"media",title:"Media",intro:"Images and other shared media."}
];
function itemSummary(item,type){
 if(type==="workshop")return item.location||"Servicing center";
 if(type==="technician")return item.skill||"Technician";
 if(type==="contact")return item.type==="Map"?"Open map":item.value;
 return item.description||item.slug||"";
}
function RecordTile({item,type}){\n const{t}=useLanguage();
 return <Link className="content-tile" to={"/home/detail?type="+type+"&id="+item.id}>
  <span className="content-tile-type">{t(entityTypes.find(x=>x.type===type)?.label||type)}</span>
  <strong>{item.name}</strong>
  {itemSummary(item,type)&&<span className="content-tile-summary">{itemSummary(item,type)}</span>}
 </Link>;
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
 if(loading||region.loading)return <PageSkeleton variant="home-overview"/>;
 return <main className="page-shell home-page">
  <section className="home-hero">
   <div className="home-hero-copy">
    <span className="eyebrow">THREE BROTHERS TECH HUB</span>
    <h1>{t("Technology services, products and support.")}</h1>
    <p>{t("Browse services, products, workshops, technicians and contact details available for your region.")}</p>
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
   if(!items.length)return null;
   const visible=items.length>4?items.slice(0,3):items;
   return <section className="home-section" key={section.type}>
    <div className="home-section-heading">
     <div><span className="eyebrow">{t(section.title)}</span><p>{t(section.intro)}</p></div>
     <Link to={"/home/list?type="+section.type}>{t("View all")}</Link>
    </div>
    <div className="content-grid">
     {visible.map(item=><RecordTile key={item.id} item={item} type={section.type}/>)}
     {items.length>4&&<Link className="content-tile content-tile-more" to={"/home/list?type="+section.type}><strong>{t("View all")} {t(section.title).toLowerCase()}</strong><span>{items.length} {t("results")}</span></Link>}
    </div>
   </section>;
  })}
  {!rows.length&&!error&&<Card title={t("Welcome")}><p className="muted">{t("No public content is currently available for this region.")}</p></Card>}
 </main>;
}
