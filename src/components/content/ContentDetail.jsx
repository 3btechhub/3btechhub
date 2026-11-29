import React,{useEffect,useMemo,useState} from "react";
import {Link,useSearchParams} from "react-router-dom";
import {Card} from "../../elements/card/index.jsx";
import {Icon,getContentIconName} from "../../elements/icon/index.jsx";
import {fetchVisibleRecordContext} from "../../services/records.js";
import {useRegion} from "../../services/region.js";
import {PageSkeleton} from "../page-skeleton/index.jsx";
import {useLanguage} from "../../services/language.js";
import {MediaIcon} from "../media-uploader/media-icon.jsx";
import PageHeader from "./PageHeader.jsx";
import RelatedRecords from "./RelatedRecords.jsx";

const detailTitles={what_we_do:"Category details",related_products:"Product family details",our_services:"Service details",our_products:"Product details",workshop:"Business profile",technician:"Professional profile",contact:"Contact details",media:"Media details"};
const relationTitles={what_we_do:"Related services and product families",related_products:"Related products and services",our_services:"Related categories and product families",our_products:"Related product family and services",workshop:"Workshop team and services",technician:"Workshop and related services",contact:"Related business information",media:"Related content"};

function ContactAction({item}) {
 const {t}=useLanguage();
 if(item.type==="Map")return <a className="button button-quiet button-medium" href={item.value} target="_blank" rel="noreferrer"><Icon name="action-detail-map"/>{t("Open map")}</a>;
 if(item.type==="Phone Number")return <a className="button button-quiet button-medium" href={"tel:"+item.value}><Icon name="action-detail-call"/>{t("Call")}</a>;
 if(item.type==="WhatsApp")return <a className="button button-quiet button-medium" href={"https://wa.me/"+item.value.replace(/[^0-9]/g,"")} target="_blank" rel="noreferrer"><Icon name="action-detail-whatsapp"/>{t("WhatsApp")}</a>;
 return null;
}
function Fact({label,children}) {
 if(!children)return null;
 return <div className="detail-fact"><span>{label}</span><strong>{children}</strong></div>;
}
function MediaGallery({items=[],displayFields=null}) {
 const {t}=useLanguage();
 if(!items.length)return null;
 return <section className="detail-section detail-media-section"><h2>{t("Photos and videos")}</h2><div className="detail-media-grid">
  {items.map(item=><figure className="detail-media-item" key={item.id}>
   {(!displayFields||displayFields.includes("Media"))&&(item.file_type==="Video"?<video src={item.signed_url} controls playsInline preload="metadata"/>:<img src={item.signed_url} alt={item.name||""} loading="lazy"/>)}
   {(!displayFields||displayFields.includes("Name")||displayFields.includes("Media Type")||displayFields.includes("Description"))&&<figcaption>{(!displayFields||displayFields.includes("Name"))&&item.name}{(!displayFields||displayFields.includes("Media Type"))&&item.file_type&&<span>{item.file_type}</span>}{(!displayFields||displayFields.includes("Description"))&&item.description&&<span>{item.description}</span>}</figcaption>}
  </figure>)}
 </div></section>;
}
export default function ContentDetail() {
 const [params]=useSearchParams(),type=params.get("type"),id=params.get("id");
 const [context,setContext]=useState(null),[loading,setLoading]=useState(true),[error,setError]=useState("");
 const region=useRegion(),{t}=useLanguage();
 useEffect(()=>{
  let active=true;
  async function load(){
   if(region.loading)return;
   if(!type||!id){setError(t("The requested record was not found."));setLoading(false);return;}
   setLoading(true);setError("");setContext(null);
   try{const data=await fetchVisibleRecordContext(type,id,region.slug);if(!active)return;if(!data)setError(t("The requested record was not found."));else setContext(data);}
   catch{if(active)setError(t("The requested record was not found."));}
   finally{if(active)setLoading(false);}
  }
  load();return()=>{active=false;};
 },[type,id,region.slug,region.loading,t]);
 const record=context?.record,related=context?.related||[];
 const relationConfig=context?.relation_config||[];
 const hasRelationConfig=relationConfig.length>0;
 const configFor=type=>relationConfig.find(item=>item.target_type===type);
 const targetVisible=type=>!hasRelationConfig||(Boolean(configFor(type))&&configFor(type).is_visible!==false);
 const mediaConfig=configFor("media");
 const contactConfig=configFor("contact");
 const showRelatedContactActions=!hasRelationConfig||(Boolean(contactConfig)&&contactConfig.is_visible!==false&&(contactConfig.display_fields||[]).some(field=>["Contact Action","Contact Type"].includes(field)));
 const relatedMedia=useMemo(()=>related.filter(x=>x.entity_type==="media"&&targetVisible("media")&&(!mediaConfig||(mediaConfig.display_fields||[]).length>0)&&x.item?.signed_url&&["Image","Video"].includes(x.item.file_type)).map(x=>x.item),[related,relationConfig]);
 const relatedContacts=useMemo(()=>related.filter(x=>x.entity_type==="contact"&&targetVisible("contact")).map(x=>x.item),[related,relationConfig]);
 const contactItems=record?.entity_type==="contact"?[record]:(showRelatedContactActions?relatedContacts:[]);
 const otherRelated=related.filter(x=>x.entity_type!=="contact"&&x.entity_type!=="media"&&targetVisible(x.entity_type));
 const mediaRecord=record?.entity_type==="media";
 if(loading||region.loading)return <PageSkeleton variant="home-detail"/>;
 return <main className="page-shell home-page home-detail-page">
  <PageHeader to="/home/list" label="Back to directory" className="detail-page-header" linkClassName="detail-back-link"/>
  {error?<Card className="detail-state"><p className="muted">{error}</p><Link className="button button-quiet button-medium" to="/home/overview">{t("Home")}</Link></Card>:record&&<>
   <Card size="large" className={"detail-card detail-card-rich detail-card-"+record.entity_type}>
    <p className="detail-eyebrow">{t(detailTitles[record.entity_type]||"Details")}</p>
    <div className={"detail-identity detail-identity-"+record.entity_type}>
     {mediaRecord&&record.signed_url
      ?record.file_type==="Video"?<video className="detail-primary-media" src={record.signed_url} controls playsInline preload="metadata"/>:<img className="detail-primary-media" src={record.signed_url} alt={record.name||""}/>
      :record.icon_url?<MediaIcon className="detail-item-icon" src={record.icon_url} size={52}/>:<Icon className="detail-item-icon" name={getContentIconName(record,record.entity_type)} size={52}/>}
     <div className="detail-identity-copy"><h1 className="ui-heading">{record.name}</h1>{record.description&&<p className="detail-description">{record.description}</p>}</div>
    </div>
    {!mediaRecord&&<div className="detail-facts">
     <Fact label={t("Location")}>{record.location}</Fact>
     <Fact label={t("Skills")}>{record.skill}</Fact>
     <Fact label={t("Contact type")}>{record.type&&t(record.type)}</Fact>
    </div>}
    {mediaRecord&&record.file_type&&<div className="detail-media-meta"><span>{t("Media type")}</span><strong>{t(record.file_type)}</strong></div>}
    {contactItems.length>0&&<section className="detail-section detail-contact-section"><h2>{t("Contact actions")}</h2><div className="detail-actions" aria-label={t("Contact actions")}>{contactItems.map(item=><React.Fragment key={item.id}>{record?.entity_type!=="contact"&&contactConfig?.display_fields?.includes("Contact Type")&&<span>{t(item.type)}</span>}{(record?.entity_type==="contact"||!hasRelationConfig||contactConfig?.display_fields?.includes("Contact Action"))&&<ContactAction item={item}/>}</React.Fragment>)}</div></section>}
   </Card>
   {!mediaRecord&&<MediaGallery items={relatedMedia} displayFields={mediaConfig?.display_fields||null}/>}
   {otherRelated.length>0&&<section className="detail-section detail-related-section"><h2>{t(relationTitles[record.entity_type]||"Related records")}</h2><RelatedRecords records={otherRelated} relationConfig={relationConfig}/></section>}
  </>}
 </main>;
}
