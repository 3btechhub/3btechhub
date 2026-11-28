import React,{useEffect,useState} from "react";
import {useSearchParams,Link} from "react-router-dom";
import {Card} from "../../elements/card/index.jsx";
import {fetchVisibleRecordContext} from "../../services/records.js";
import {useRegion} from "../../services/region.js";
import {PageSkeleton} from "../../components/page-skeleton/index.jsx";
import {useLanguage} from "../../services/language.js";
import {Icon} from "../../elements/icon/index.jsx";
import {MediaIcon} from "../../components/media-uploader/media-icon.jsx";
function ContactAction({item}){const{t}=useLanguage();
 if(item.type==="Map")return <a className="button button-quiet button-medium" href={item.value} target="_blank" rel="noreferrer"><Icon name="action-detail-map"/>{t("Open map")}</a>;
 if(item.type==="Phone Number")return <a className="button button-quiet button-medium" href={"tel:"+item.value}><Icon name="action-detail-call"/>{t("Call")}</a>;
 if(item.type==="WhatsApp")return <a className="button button-quiet button-medium" href={"https://wa.me/"+item.value.replace(/[^0-9]/g,"")} target="_blank" rel="noreferrer"><Icon name="action-detail-whatsapp"/>{t("WhatsApp")}</a>;return null;}
export function HomeDetail(){
 const[params]=useSearchParams(),type=params.get("type"),id=params.get("id");
 const[context,setContext]=useState(null),[loading,setLoading]=useState(true),[error,setError]=useState("");
 const region=useRegion(),{t}=useLanguage();
 useEffect(()=>{let active=true;async function load(){if(region.loading)return;if(!type||!id){setError(t("The requested record was not found."));setLoading(false);return;}
 setLoading(true);setError("");setContext(null);try{const data=await fetchVisibleRecordContext(type,id,region.slug);if(!active)return;if(!data)setError(t("The requested record was not found."));else setContext(data);}catch{if(active)setError(t("The requested record was not found."));}finally{if(active)setLoading(false);}}
 load();return()=>{active=false;};},[type,id,region.slug,region.loading]);
 if(loading||region.loading)return <PageSkeleton variant="home-detail"/>;
 const record=context?.record,related=context?.related||[],contacts=related.filter(x=>x.entity_type==="contact").map(x=>x.item),contactItems=record?.entity_type==="contact"?[record]:contacts,relatedContent=related.filter(x=>x.entity_type!=="contact"&&x.item);
 return <main className="page-shell home-page home-detail-page"><Link to="/home/list" className="detail-back-link">← {t("Back to directory")}</Link>
 {error?<Card className="detail-state"><p className="muted">{error}</p><Link className="button button-quiet button-medium" to="/home/overview">{t("Home")}</Link></Card>:record&&<>
 <Card size="large" className="detail-card detail-card-minimal"><h1 className="ui-heading"><span>{record.name}</span>{record.icon_url&&<MediaIcon className="detail-item-icon" src={record.icon_url} size={42}/>}</h1>
 {record.description&&<p className="detail-description">{record.description}</p>}
 <div className="detail-facts">{record.location&&<div><span>{t("Location")}</span><strong>{record.location}</strong></div>}{record.skill&&<div><span>{t("Skills")}</span><strong>{record.skill}</strong></div>}{record.type&&<div><span>{t("Contact type")}</span><strong>{t(record.type)}</strong></div>}</div>
 {contactItems.length>0&&<div className="detail-actions" aria-label={t("Contact actions")}>{contactItems.map(item=><ContactAction key={item.id} item={item}/>)}</div>}</Card>
 {relatedContent.length>0&&<section className="detail-related" aria-label={t("Related information")}><h2>{t("Related information")}</h2><div className="content-grid">{relatedContent.map(({item,entity_type})=><Link className="content-tile content-tile-minimal" key={entity_type+item.id} to={"/home/detail?type="+encodeURIComponent(entity_type)+"&id="+encodeURIComponent(item.id)} aria-label={item.name}><span className="content-tile-title"><strong>{item.name}</strong>{item.icon_url&&<MediaIcon src={item.icon_url} size={28}/>}</span></Link>)}</div></section>}</>}</main>;
}