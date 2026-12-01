import React,{useEffect,useState} from "react";
import {Link} from "react-router-dom";
import {fetchVisibleContent} from "../../services/records.js";
import {useRegion} from "../../services/region.js";
import {PageSkeleton} from "../../components/page-skeleton/index.jsx";
import {useLanguage} from "../../services/language.js";
import {Icon,getContentIconName} from "../../elements/icon/index.jsx";
import {MediaIcon} from "../../components/media-uploader/media-icon.jsx";
import {supabase} from "../../database/client.js";
import {ProfileCardActions} from "../../components/content/ContentCard.jsx";
import {ImagePreviewer} from "../../components/image-previewer/index.jsx";
import {VideoPlayer} from "../../components/video-player/index.jsx";
const PREVIEW_LIMIT=4;
const canonicalWhatWeDo=["Buy","Sell","Repair","Install","Maintenance","Home Delivery"];
const defaultHomeSections={intro:true,what_we_do:true,product_category:true,our_products:true,workshops:true,technicians:true,gallery:true};
const sections=[
 {key:"what_we_do",type:"service",title:"What We Do",to:"/what-we-do"},
 {key:"product_category",type:"product_category",title:"Product Category",to:"/product-category"},
 {key:"our_products",type:"product",title:"Our Products",to:"/our-products"},
 {key:"workshops",type:"workshop",title:"Workshops",to:"/our-workshops"},
 {key:"technicians",type:"technician",title:"Technicians",to:"/our-technicians"},
 {key:"gallery",type:"media",title:"Gallery",to:"/gallery"}
];
const categoryProducts={
 television:["LED TV","TV Remote","TV Stand","TV Wall Mount","Remote Battery"],
 phone:["Feature Phone","Smartphone","Phone Cover","Phone Display"],
 "satellite-dish":["Satellite Dish","Satellite LNB","Satellite Receiver","Coaxial Cable","HDMI Cable","Receiver Charger","Receiver Remote"],
 "security-camera":["Security Camera","Camera DVR","Camera Adapter"]
};
function RecordIcon({item,type,size=24}){return item.icon_url?<MediaIcon src={item.icon_url} size={size}/>:<Icon name={getContentIconName(item,type)||"content-browser"} size={size}/>;}
function RecordTile({item,type}){
 const{t}=useLanguage();
 const detailPath="/home/detail?type="+type+"&id="+item.id;
 const content=<><span className="content-tile-title"><RecordIcon item={item} type={type} size={28}/><strong>{type==="service"?t(item.name):item.name}</strong></span>{type==="workshop"&&item.location&&<span className="content-tile-summary">{item.location}</span>}{type==="technician"&&item.skill&&<span className="content-tile-summary">{item.skill}</span>}</>;
 if(type==="workshop"||type==="technician")return <article className={"content-tile home-card home-card-"+type+" profile-card-shell"}><Link className="profile-card-main" to={detailPath}>{content}</Link><ProfileCardActions record={item}/></article>;
 return <Link className={"content-tile home-card home-card-"+type} to={detailPath}>{content}</Link>;
}
function CategoryTile({item}){const{t}=useLanguage();return <Link className="content-tile home-card home-card-product-category" to={"/home/list?type=product&category="+encodeURIComponent(item.slug)}><span className="content-tile-title"><Icon name={getContentIconName(item,"product")||"category"} size={28}/><strong>{t(item.name)}</strong></span></Link>;}
function GalleryTile({item}){return <Link className="gallery-tile home-card home-card-gallery" to={"/home/detail?type=media&id="+item.id} aria-label={"Open "+item.name}>{item.file_type==="Video"?<VideoPlayer src={item.signed_url} muted playsInline preload="metadata"/>:<ImagePreviewer src={item.signed_url} alt={item.name}/>}<strong>{item.name}</strong></Link>;}
export function HomeOverview(){
 const[rows,setRows]=useState([]),[categories,setCategories]=useState([]),[loading,setLoading]=useState(true),[error,setError]=useState(""),[visibility,setVisibility]=useState(defaultHomeSections);
 const region=useRegion(),{t}=useLanguage();
 useEffect(()=>{
  let active=true;if(region.loading)return;setLoading(true);setError("");
  Promise.all([fetchVisibleContent(region.slug),supabase.from("Product Category").select("id,name,slug").order("name"),supabase.from("Setting").select("value").eq("name","home_section_visibility").maybeSingle()])
   .then(([content,categoryResult,settingResult])=>{if(!active)return;setRows(content||[]);if(categoryResult.error)throw categoryResult.error;setCategories(categoryResult.data||[]);if(!settingResult.error&&settingResult.data?.value){const saved=settingResult.data.value;setVisibility({...defaultHomeSections,...saved,workshops:saved.workshops??saved.our_workshops??defaultHomeSections.workshops,technicians:saved.technicians??saved.our_technicians??defaultHomeSections.technicians});}})
   .catch(err=>{console.error("[3B TECH HUB] Home content could not be loaded.",err);if(active)setError("Content could not be loaded. Please try again later.");})
   .finally(()=>{if(active)setLoading(false);});
  return()=>{active=false;};
 },[region.slug,region.loading]);
 if(loading||region.loading)return <PageSkeleton variant="home-overview"/>;
 return <main className="page-shell home-page">
  {visibility.intro&&<section className="home-hero home-hero-premium" aria-label="Intro"><div className="home-hero-copy"><h1><span className="home-hero-brand-mark">3B</span><span className="home-hero-brand-name">TECH HUB</span></h1><span className="home-hero-rule" aria-hidden="true"/><p className="home-intro-tagline">{t("Technology Services & Marketplace")}</p></div></section>}
  {error&&<p className="error-message" role="alert">{error}</p>}
  {!error&&sections.filter(section=>visibility[section.key]).map(section=>{
   let items=section.type==="product_category"?categories:rows.filter(row=>row.entity_type===section.type);
   if(section.type==="service")items=items.filter(row=>canonicalWhatWeDo.includes(row.name));
   if(section.type==="media")items=items.filter(row=>["Image","Video"].includes(row.file_type)&&row.signed_url);
   if(section.type==="product")items=items.filter(row=>Object.values(categoryProducts).flat().includes(row.name));
   if(!items.length)return null;
   const visible=items.slice(0,PREVIEW_LIMIT);
   return <section className={"home-section home-section-"+section.type} key={section.key}>
    <div className="home-section-heading"><h2><Link className="home-section-title-link" to={section.to}><span>{t(section.title)}</span><Icon name={section.type==="service"?"section-what-we-do":section.type==="workshop"?"section-workshop":section.type==="technician"?"section-technicians":section.type==="media"?"section-gallery":"section-related-products"} size={22}/></Link></h2></div>
    <div className={"content-grid content-grid-"+section.type}>{section.type==="media"?visible.map(item=><GalleryTile key={item.id} item={item}/>):section.type==="product_category"?visible.map(item=><CategoryTile key={item.id} item={item}/>):visible.map(item=><RecordTile key={item.id} item={item} type={section.type}/>)}</div>
   </section>;
  })}
 </main>;
}