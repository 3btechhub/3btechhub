import React,{useEffect,useState} from "react";
import {Link,useSearchParams} from "react-router-dom";
import {Card} from "../../elements/card/index.jsx";
import {Icon,getContentIconName} from "../../elements/icon/index.jsx";
import {fetchVisibleRecord} from "../../services/records.js";
import {useRegion} from "../../services/region.js";
import {PageSkeleton} from "../page-skeleton/index.jsx";
import {useLanguage} from "../../services/language.js";
import {MediaIcon} from "../media-uploader/media-icon.jsx";
import {getProductIllustrationUrl} from "./product-illustration.js";
import PageHeader from "./PageHeader.jsx";
import {ImagePreviewer} from "../image-previewer/index.jsx";
import {VideoPlayer} from "../video-player/index.jsx";
import {useRelatedInfo} from "../relation-controller/index.js";

export default function ContentDetail() {
 const [params]=useSearchParams(),type=params.get("type"),id=params.get("id");
 const [record,setRecord]=useState(null),[loading,setLoading]=useState(true),[error,setError]=useState("");
 const region=useRegion(),{t}=useLanguage();
 const {items:relatedItems}=useRelatedInfo(type,id,region.slug);
 useEffect(()=>{
  let active=true;
  async function load(){
   if(region.loading)return;
   if(!type||!id){setError(t("The requested record was not found."));setLoading(false);return;}
   setLoading(true);setError("");setRecord(null);
   try{const data=await fetchVisibleRecord(type,id,region.slug);if(!active)return;if(!data)setError(t("The requested record was not found."));else setRecord(data);}
   catch{if(active)setError(t("The requested record was not found."));}
   finally{if(active)setLoading(false);}
  }
  load();return()=>{active=false;};
 },[type,id,region.slug,region.loading,t]);
 const mediaRecord=record?.entity_type==="gallery";
 const productIllustration=getProductIllustrationUrl(record);
 if(loading||region.loading)return <PageSkeleton variant="detail"/>;
 return <main className="page-shell home-page home-detail-page">
  <PageHeader to={type==="gallery"?"/list?type=gallery":"/list?type="+encodeURIComponent(type||"")} label="Back to list" className="detail-page-header" linkClassName="detail-back-link"/>
  {error?<Card className="detail-state"><p className="muted">{error}</p><Link className="button button-quiet button-medium" to="/">{t("Home")}</Link></Card>:record&&
   <Card size="large" className={"detail-card detail-card-rich detail-card-"+record.entity_type}>
    <div className={"detail-identity detail-identity-"+record.entity_type}>
     {mediaRecord&&record.signed_url
      ?record.file_type==="Video"?<VideoPlayer className="detail-primary-media" src={record.signed_url} controls playsInline preload="metadata"/>:record.file_type==="Document"?<Icon className="detail-item-icon" name="file" size={52}/>:record.file_type==="Icon"?<MediaIcon className="detail-item-icon" src={record.signed_url} size={52}/>:<ImagePreviewer className="detail-primary-media" src={record.signed_url} alt={record.name||""}/>
      :productIllustration?<ImagePreviewer className="detail-product-illustration" src={productIllustration} alt={record.name||""}/>:record.icon_url?<MediaIcon className="detail-item-icon" src={record.icon_url} size={52}/>:<Icon className="detail-item-icon" name={getContentIconName(record,record.entity_type)} size={52}/>}
     <div className="detail-identity-copy"><h1 className="ui-heading">{record.name}</h1>{record.description&&<p className="detail-description">{record.description}</p>}</div>
    </div>
   </Card>}
  {record&&relatedItems.length>0&&<section className="related-info-section">
   <h2 className="ui-heading">{t("Related Info")}</h2>
   <div className="content-grid related-info-grid">{relatedItems.map(item=><Link key={item.entity_type+item.id} className="content-tile" to={"/detail?type="+encodeURIComponent(item.entity_type)+"&id="+encodeURIComponent(item.id)}><strong>{item.name||item.entity_label}</strong>{item.relation_type&&<span className="muted">{t(item.relation_type)}</span>}</Link>)}</div>
  </section>}
 </main>;
}
