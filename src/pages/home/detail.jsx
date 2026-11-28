import React,{useEffect,useState} from "react";
import {useSearchParams,Link} from "react-router-dom";
import {Card} from "../../elements/card/index.jsx";
import {fetchVisibleRecordContext} from "../../services/records.js";
import {useRegion} from "../../services/region.js";
import {PageSkeleton} from "../../components/page-skeleton/index.jsx";
import {useLanguage} from "../../services/language.js";
import {Icon} from "../../elements/icon/index.jsx";
import {MediaIcon} from "../../components/media-uploader/media-icon.jsx";

function ContactAction({item}){
 const{t}=useLanguage();
 if(item.type==="Map")return <a className="button button-quiet button-medium" href={item.value} target="_blank" rel="noreferrer"><Icon name="action-detail-map"/>{t("Open map")}</a>;
 if(item.type==="Phone Number")return <a className="button button-quiet button-medium" href={"tel:"+item.value}><Icon name="action-detail-call"/>{t("Call")}</a>;
 if(item.type==="WhatsApp")return <a className="button button-quiet button-medium" href={"https://wa.me/"+item.value.replace(/[^0-9]/g,"")} target="_blank" rel="noreferrer"><Icon name="action-detail-whatsapp"/>{t("WhatsApp")}</a>;
 return null;
}
export function HomeDetail(){
 const[params]=useSearchParams(),type=params.get("type"),id=params.get("id");
 const[context,setContext]=useState(null),[loading,setLoading]=useState(true),[error,setError]=useState("");
 const region=useRegion(),{t}=useLanguage();
 useEffect(()=>{
  let active=true;
  async function load(){
   if(region.loading)return;
   if(!type||!id){setError(t("The requested record was not found."));setLoading(false);return;}
   setLoading(true);setError("");
   try{const data=await fetchVisibleRecordContext(type,id,region.slug);if(!active)return;if(!data)setError(t("The requested record was not found or is not available in this region."));else setContext(data);}
   catch{if(active)setError(t("The requested record could not be loaded."));}
   finally{if(active)setLoading(false);}
  }
  load();return()=>{active=false;};
 },[type,id,region.slug,region.loading]);
 if(loading||region.loading)return <PageSkeleton variant="home-detail"/>;
 const record=context?.record,related=context?.related||[];
 const contacts=related.filter(x=>x.entity_type==="contact").map(x=>x.item);
 const contactItems=record?.entity_type==="contact"?[record]:contacts;
 const relatedContent=related.filter(x=>x.entity_type!=="contact"&&x.item);
 return <main className="page-shell home-page">
  <div className="page-intro"><Link to="/home/list">← {t("Back to directory")}</Link><span className="eyebrow">{t(record?.entity_label||"DETAIL")}</span></div>
  <Card size="large" className="detail-card">
   {error?<p className="error-message" role="alert">{error}</p>:record&&<>
    <span className="eyebrow">{t(record.entity_label)}</span>
    <h1 className="ui-heading"><span>{record.name}</span>{record.icon_url&&<MediaIcon className="detail-item-icon" src={record.icon_url} size={40}/>}</h1>
    {record.description&&<p className="detail-description">{record.description}</p>}
    <div className="detail-facts">
     {record.location&&<div><span>{t("Location")}</span><strong>{record.location}</strong></div>}
     {record.skill&&<div><span>{t("Skills")}</span><strong>{record.skill}</strong></div>}
     {record.type&&<div><span>{t("Contact type")}</span><strong>{t(record.type)}</strong></div>}
     {record.slug&&<div><span>{t("Reference")}</span><strong>{record.slug}</strong></div>}
    </div>
    {contactItems.length>0&&<div className="detail-actions">{contactItems.map(item=><ContactAction key={item.id} item={item}/>)}</div>}
   </>}
  </Card>
  {relatedContent.length>0&&<Card title={t("Related information")} iconName="related-info">
   <div className="content-grid">{relatedContent.map(({item,entity_type,entity_label})=><Link className="content-tile" key={entity_type+item.id} to={"/home/detail?type="+entity_type+"&id="+item.id}>
    <span className="content-tile-type">{t(entity_label)}</span><span className="content-tile-title"><strong>{item.name}</strong>{item.icon_url&&<MediaIcon src={item.icon_url}/>}</span>
    <span className="content-tile-summary">{item.location||item.skill||item.description||item.slug||""}</span>
   </Link>)}</div>
  </Card>}
  {contacts.length>0&&<Card title={t("Contact information")} iconName="contact-info">
   <div className="record-list">{contacts.map(item=><div className="contact-line" key={item.id}><div><strong>{t(item.type)}</strong></div><ContactAction item={item}/></div>)}</div>
  </Card>}
  <div className="action-row"><Link className="button button-quiet button-medium" to="/home/list">{t("Back to directory")}</Link><Link className="button button-primary button-medium" to="/home/overview">{t("Home")}</Link></div>
 </main>;
}
