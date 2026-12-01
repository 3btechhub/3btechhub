import React,{useEffect,useState} from "react";
import {Link} from "react-router-dom";
import {fetchVisibleContent,fetchVisibleHomeRelations,fetchVisibleHomeProductRelations} from "../../services/records.js";
import {useRegion} from "../../services/region.js";
import {PageSkeleton} from "../../components/page-skeleton/index.jsx";
import {useLanguage} from "../../services/language.js";
import {Icon,getContentIconName} from "../../elements/icon/index.jsx";
import {MediaIcon} from "../../components/media-uploader/media-icon.jsx";
import {supabase} from "../../database/client.js";
import {ProfileCardActions} from "../../components/content/ContentCard.jsx";

const HOME_SECTION_PREVIEW_LIMIT=4;
const defaultHomeSections={intro:true,what_we_do:true,products_we_service:true,products_we_sell:false,workshop:true,technician:true,gallery:true};
const sectionIcons={service:"section-what-we-do",products_we_service:"section-related-products",products_we_sell:"section-related-products",workshop:"section-workshop",technician:"section-technicians",gallery:"section-gallery"};
const recordIcons={service:"what-we-do-navigation",product:"related-products-navigation",workshop:"record-workshop",technician:"record-technician"};
const sections=[
 {type:"service",key:"what_we_do",title:"What We Do"},
 {type:"products_we_service",key:"products_we_service",title:"Products We Service"},
 {type:"products_we_sell",key:"products_we_sell",title:"Products We Sell"},
 {type:"workshop",key:"workshop",title:"Our Establishments"},
 {type:"technician",key:"technician",title:"Our Technicians"},
 {type:"gallery",key:"gallery",title:"Gallery"}
];
function RecordIcon({item,type,size=24}){return item.icon_url?<MediaIcon src={item.icon_url} size={size}/>:<Icon name={getContentIconName(item,type)||recordIcons[type]||"content-browser"} size={size} className="home-default-icon"/>;}
function RecordTile({item,type}){
 const{t}=useLanguage();
 const detailPath="/home/detail?type="+type+"&id="+item.id;
 const content=<>
  <span className="content-tile-title">{(type==="service"||type==="product")&&<RecordIcon item={item} type={type} size={type==="service"?32:26}/>}<strong>{item.name}</strong>{type!=="service"&&type!=="product"&&<RecordIcon item={item} type={type}/>}</span>
  {(type==="workshop"&&item.location||type==="technician"&&item.skill)&&<span className="content-tile-summary">{type==="workshop"?item.location:item.skill}</span>}
 </>;
 if(type==="workshop"||type==="technician")return <article className={"content-tile home-card home-card-"+type+" profile-card-shell"}>
  <Link className="profile-card-main" to={detailPath} aria-label={t("Open")+" "+item.name}>{content}</Link>
  <ProfileCardActions record={item}/>
 </article>;
 return <article className={"content-tile home-card home-card-"+type}>
  <Link className="home-category-main" to={detailPath} aria-label={t("Open")+" "+item.name}>{content}</Link>
 </article>;
}
function GalleryTile({item}){
 const{t}=useLanguage();
 return <Link className="gallery-tile home-card home-card-gallery" to={"/home/detail?type=media&id="+item.id} aria-label={t("Open")+" "+item.name}>
  {item.file_type==="Video"?<video src={item.signed_url} muted playsInline preload="metadata"/>:<img src={item.signed_url} alt={item.name} loading="lazy"/>}
  <strong>{item.name}</strong>
 </Link>;
}
export function HomeOverview(){
 const[rows,setRows]=useState([]),[homeRelations,setHomeRelations]=useState([]),[productRelations,setProductRelations]=useState([]),[loading,setLoading]=useState(true),[error,setError]=useState(""),[sectionVisibility,setSectionVisibility]=useState(defaultHomeSections);
 const region=useRegion(),{t}=useLanguage();
 useEffect(()=>{
  let active=true;
  if(region.loading)return;
  setLoading(true);setError("");
  async function loadHome(){
   try{
    const [contentResult,serviceRelationsResult,productRelationsResult,settingResult]=await Promise.allSettled([
     fetchVisibleContent(region.slug),
     fetchVisibleHomeRelations(region.slug),
     fetchVisibleHomeProductRelations(region.slug),
     supabase?supabase.from("Setting").select("value").eq("name","home_section_visibility").maybeSingle():Promise.resolve({data:null,error:null})
    ]);
    if(!active)return;
    if(contentResult.status==="rejected")throw contentResult.reason;
    setRows(contentResult.value||[]);
    setHomeRelations(serviceRelationsResult.status==="fulfilled"?serviceRelationsResult.value||[]:[]);
    setProductRelations(productRelationsResult.status==="fulfilled"?productRelationsResult.value||[]:[]);
    if(serviceRelationsResult.status==="rejected")console.warn("[3B TECH HUB] Products We Service relations could not be loaded.",serviceRelationsResult.reason);
    if(productRelationsResult.status==="rejected")console.warn("[3B TECH HUB] Products We Sell relations could not be loaded.",productRelationsResult.reason);
    if(settingResult.status==="fulfilled"){
     const setting=settingResult.value;
     if(!setting.error&&setting.data?.value)setSectionVisibility({...defaultHomeSections,...setting.data.value});
     else if(setting.error)console.warn("[3B TECH HUB] Home section settings could not be loaded; using defaults.",setting.error);
    }else console.warn("[3B TECH HUB] Home section settings request failed; using defaults.",settingResult.reason);
   }catch(error){
    console.error("[3B TECH HUB] Homepage content request failed.",error);
    if(active)setError(t("Content could not be loaded. Please try again later."));
   }finally{if(active)setLoading(false);}
  }
  loadHome();
  return()=>{active=false;};
 },[region.slug,region.loading,t]);
 if(loading||region.loading)return <PageSkeleton variant="home-overview"/>;
 const serviceProductIds=new Set(homeRelations.filter(x=>x.target_type==="product").map(x=>x.target_id));
 const sellableProductIds=new Set(productRelations.map(x=>x.product_id));
 return <main className="page-shell home-page">
  {sectionVisibility.intro&&<section className="home-hero home-hero-premium" aria-labelledby="home-intro-title"><div className="home-hero-copy"><h1 id="home-intro-title"><span className="home-hero-brand-mark">3B</span><span className="home-hero-brand-name">TECH HUB</span></h1><span className="home-hero-rule" aria-hidden="true"/><p className="home-intro-tagline">{t("Technology Services & Marketplace")}</p></div></section>}
  {error&&<p className="error-message" role="alert">{error}</p>}
  {!error&&sections.filter(section=>sectionVisibility[section.key]).map(section=>{
   let items=[];
   if(section.type==="service")items=rows.filter(row=>row.entity_type==="service");
   else if(section.type==="products_we_service")items=rows.filter(row=>row.entity_type==="product"&&serviceProductIds.has(row.id));
   else if(section.type==="products_we_sell")items=rows.filter(row=>row.entity_type==="product"&&sellableProductIds.has(row.id));
   else if(section.type==="gallery")items=rows.filter(row=>row.entity_type==="media"&&["Image","Video"].includes(row.file_type)&&row.signed_url);
   else items=rows.filter(row=>row.entity_type===section.type);
   if(!items.length)return null;
   const visible=items.slice(0,HOME_SECTION_PREVIEW_LIMIT);
   const listType=section.type==="products_we_service"||section.type==="products_we_sell"?"product":section.type;
   const target="/home/list?type="+section.type;
   return <section className={"home-section home-section-"+section.type} key={section.type}>
    <div className="home-section-heading"><h2><Link className="home-section-title-link" to={target}><span>{t(section.title)}</span><Icon name={sectionIcons[section.type]} size={22}/></Link></h2></div>
    <div className={"content-grid content-grid-"+section.type}>{section.type==="gallery"?visible.map(item=><GalleryTile key={item.id} item={item}/>):visible.map(item=><RecordTile key={item.id} item={item} type={listType}/>)}</div>
   </section>;
  })}
 </main>;
}
