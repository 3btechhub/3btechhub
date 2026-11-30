import React,{useEffect,useMemo,useState} from "react";
import {Link} from "react-router-dom";
import {fetchVisibleContent,fetchVisibleHomeRelations} from "../../services/records.js";
import {useRegion} from "../../services/region.js";
import {PageSkeleton} from "../../components/page-skeleton/index.jsx";
import {useLanguage} from "../../services/language.js";
import {Icon,getContentIconName} from "../../elements/icon/index.jsx";
import {MediaIcon} from "../../components/media-uploader/media-icon.jsx";
import {supabase} from "../../database/client.js";

const HOME_SECTION_PREVIEW_LIMIT=4;
const defaultHomeSections={intro:true,what_we_do:true,related_products:true,our_services:false,our_products:false,workshop:false,technician:false,contact:true,gallery:true};
const sectionIcons={what_we_do:"section-what-we-do",related_products:"section-related-products",our_services:"section-our-services",our_products:"section-our-products",workshop:"section-workshop",technician:"section-technicians",contact:"section-contacts",gallery:"section-gallery"};
const recordIcons={what_we_do:"what-we-do-navigation",related_products:"related-products-navigation",our_services:"record-service",our_products:"record-product",workshop:"record-workshop",technician:"record-technician",contact:"record-contact"};
function RecordIcon({item,type,size=24}){return item.icon_url?<MediaIcon src={item.icon_url} size={size}/>:<Icon name={getContentIconName(item,type)||recordIcons[type]||"content-browser"} size={size} className="home-default-icon"/>;}
const sections=[
 {type:"what_we_do",key:"what_we_do",title:"What We Do"},
 {type:"related_products",key:"related_products",title:"Related Products"},
 {type:"our_services",key:"our_services",title:"Our Services"},
 {type:"our_products",key:"our_products",title:"Our Products"},
 {type:"workshop",key:"workshop",title:"Workshops"},
 {type:"technician",key:"technician",title:"Technicians"},
 {type:"contact",key:"contact",title:"Contacts"},
 {type:"gallery",key:"gallery",title:"Gallery"}
];
function itemSummary(item,type){if(type==="workshop")return item.location||"";if(type==="technician")return item.skill||"";return "";}
const relationSectionLabels={related_products:"Related Products",our_services:"Our Services",media:"Gallery"};
function RecordTile({item,type,relatedItems=[]}){
 const{t}=useLanguage();
 const groups=type==="what_we_do"?Object.entries(relatedItems.reduce((all,related)=>{(all[related.entity_type]||(all[related.entity_type]=[])).push(related);return all;},{})):[];
 return <article className={"content-tile home-card home-card-"+type}>
  <Link className="home-category-main" to={"/home/detail?type="+type+"&id="+item.id} aria-label={t("Open")+" "+item.name}>
   <span className="content-tile-title">{(type==="what_we_do"||type==="related_products"||type==="our_products")&&<RecordIcon item={item} type={type} size={type==="what_we_do"?32:26}/>}<strong>{item.name}</strong>{type!=="what_we_do"&&type!=="related_products"&&type!=="our_products"&&<RecordIcon item={item} type={type}/>}</span>
   {itemSummary(item,type)&&<span className="content-tile-summary">{itemSummary(item,type)}</span>}
  </Link>
  {groups.length>0&&<div className="home-category-related">{groups.map(([targetType,targets])=><div className="home-category-related-group" key={targetType}>
   <span className="home-category-related-label">{t(relationSectionLabels[targetType]||targetType)}</span>
   <div className="home-category-related-links">{targets.map(target=><Link className="home-related-link" key={target.id} to={"/home/detail?type="+target.entity_type+"&id="+target.id}>{target.name}</Link>)}</div>
  </div>)}</div>}
 </article>;
}
function GalleryTile({item}){
 const{t}=useLanguage();
 return <Link className="gallery-tile home-card home-card-gallery" to={"/home/detail?type=media&id="+item.id} aria-label={t("Open")+" "+item.name}>
  {item.file_type==="Video"?<video src={item.signed_url} muted playsInline preload="metadata"/>:<img src={item.signed_url} alt={item.name} loading="lazy"/>}
  <strong>{item.name}</strong>
 </Link>;
}
function ContactTile({group}){
 const{t}=useLanguage(),phone=group.items.find(item=>item.type==="Phone Number"),whatsapp=group.items.find(item=>item.type==="WhatsApp"),map=group.items.find(item=>item.type==="Map"),primary=phone||whatsapp||map||group.items[0];
 return <article className="content-tile home-card home-card-contact contact-tile">
  <Link className="contact-record-link" to={"/home/detail?type=contact&id="+primary.id}>
   <span className="content-tile-title"><strong>{group.name}</strong><RecordIcon item={primary} type="contact"/></span>
  </Link>
  <div className="contact-shortcuts">{phone&&<a className="button button-success button-small" href={"tel:"+phone.value}>{t("Call")}</a>}{whatsapp&&<a className="button button-success button-small" href={"https://wa.me/"+whatsapp.value.replace(/[^0-9]/g,"")} target="_blank" rel="noreferrer">{t("WhatsApp")}</a>}{map&&<a className="button button-quiet button-small" href={map.value} target="_blank" rel="noreferrer">{t("Open map")}</a>}</div>
 </article>;
}
export function HomeOverview(){
 const[rows,setRows]=useState([]),[homeRelations,setHomeRelations]=useState([]),[loading,setLoading]=useState(true),[error,setError]=useState(""),[sectionVisibility,setSectionVisibility]=useState(defaultHomeSections);
 const region=useRegion(),{t}=useLanguage();
 useEffect(()=>{
  let active=true;
  if(region.loading)return;
  setLoading(true);setError("");
  async function loadHome(){
   try{
    const [contentResult,settingResult,relationResult]=await Promise.allSettled([
     fetchVisibleContent(region.slug),
     supabase?supabase.from("settings").select("value").eq("name","home_section_visibility").maybeSingle():Promise.resolve({data:null,error:null}),
     fetchVisibleHomeRelations(region.slug)
    ]);
    if(!active)return;
    if(contentResult.status==="rejected")throw contentResult.reason;
    setRows(contentResult.value||[]);
    if(relationResult.status==="fulfilled")setHomeRelations(relationResult.value||[]);
    else{setHomeRelations([]);console.warn("[3B TECH HUB] Homepage relationships could not be loaded.",relationResult.reason);}
    // Home section preferences are optional. A settings outage must not
    // replace the entire homepage with a content-loading error.
    if(settingResult.status==="fulfilled"){
     const setting=settingResult.value;
     if(!setting.error&&setting.data?.value)setSectionVisibility({...defaultHomeSections,...setting.data.value});
     else if(setting.error)console.warn("[3B TECH HUB] Home section settings could not be loaded; using defaults.",setting.error);
    }else{
     console.warn("[3B TECH HUB] Home section settings request failed; using defaults.",settingResult.reason);
    }
   }catch(error){
    console.error("[3B TECH HUB] Homepage content request failed.",error);
    if(active)setError(t("Content could not be loaded. Please try again later."));
   }finally{
    if(active)setLoading(false);
   }
  }
  loadHome();
  return()=>{active=false;};
 },[region.slug,region.loading,t]);
 const contactGroups=useMemo(()=>{const groups=new Map();rows.filter(row=>row.entity_type==="contact").forEach(item=>{const key=item.name||"Contact";if(!groups.has(key))groups.set(key,{name:key,items:[]});groups.get(key).items.push(item);});return [...groups.values()];},[rows]);
 const relatedByCategory=useMemo(()=>{const byKey=new Map(rows.map(item=>[item.entity_type+"|"+item.id,item]));const grouped={};homeRelations.forEach(relation=>{const item=byKey.get(relation.target_type+"|"+relation.target_id);if(!item)return;(grouped[relation.category_id]||(grouped[relation.category_id]=[])).push({...item,display_order:relation.display_order});});Object.values(grouped).forEach(items=>items.sort((a,b)=>(a.display_order??0)-(b.display_order??0)||String(a.name||"").localeCompare(String(b.name||""))));return grouped;},[homeRelations,rows]);
 const relatedByCategory=useMemo(()=>{const byKey=new Map(rows.map(item=>[item.entity_type+"|"+item.id,item]));const grouped={};homeRelations.forEach(relation=>{const item=byKey.get(relation.target_type+"|"+relation.target_id);if(!item)return;(grouped[relation.category_id]||(grouped[relation.category_id]=[])).push({...item,display_order:relation.display_order});});Object.values(grouped).forEach(items=>items.sort((a,b)=>(a.display_order??0)-(b.display_order??0)||String(a.name||"").localeCompare(String(b.name||""))));return grouped;},[homeRelations,rows]);
 if(loading||region.loading)return <PageSkeleton variant="home-overview"/>;
 return <main className="page-shell home-page">
  {sectionVisibility.intro&&<section className="home-hero home-hero-premium" aria-labelledby="home-intro-title"><div className="home-hero-copy"><h1 id="home-intro-title"><span className="home-hero-brand-mark">3B</span><span className="home-hero-brand-name">TECH HUB</span></h1><span className="home-hero-rule" aria-hidden="true"/><p className="home-intro-tagline">{t("Technology Services & Marketplace")}</p></div></section>}
  {error&&<p className="error-message" role="alert">{error}</p>}
  {!error&&sections.filter(section=>sectionVisibility[section.key]).map(section=>{
   const gallerySection=section.type==="gallery",contactSection=section.type==="contact";
   const items=gallerySection?rows.filter(row=>row.entity_type==="media"&&["Image","Video"].includes(row.file_type)&&row.signed_url):rows.filter(row=>row.entity_type===section.type);
   const source=contactSection?contactGroups:items;
   if(!source.length)return null;
   const visible=source.slice(0,HOME_SECTION_PREVIEW_LIMIT);
   const target="/home/list?type="+(gallerySection?"gallery":section.type);
   const iconKey=sectionIcons[section.type];
   return <section className={"home-section home-section-"+section.type} key={section.type}>
    <div className="home-section-heading">
     <h2><Link className="home-section-title-link" to={target}><span>{t(section.title)}</span><Icon name={iconKey} size={22}/></Link></h2>
     {source.length>HOME_SECTION_PREVIEW_LIMIT&&<Link className="button button-quiet button-small home-view-all" to={target}>{t("View All")}</Link>}
    </div>
    <div className={"content-grid content-grid-"+section.type}>{contactSection?visible.map(group=><ContactTile key={group.name} group={group}/>):gallerySection?visible.map(item=><GalleryTile key={item.id} item={item}/>):visible.map(item=><RecordTile key={item.id} item={item} type={section.type} relatedItems={relatedByCategory[item.id]||[]}/>)}</div>
   </section>;
  })}
 </main>;
}
