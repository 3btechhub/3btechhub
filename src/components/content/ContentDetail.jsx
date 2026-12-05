import React,{useEffect,useState} from "react";
import {Link,useSearchParams} from "react-router-dom";
import {Card} from "../../elements/card/index.jsx";
import {Icon,getContentIconName} from "../../elements/icon/index.jsx";
import {detailRelationRules,fetchVisibleRecordContext} from "../../services/records.js";
import {useRegion} from "../../services/region.js";
import {PageSkeleton} from "../page-skeleton/index.jsx";
import {useLanguage} from "../../services/language.js";
import {MediaIcon} from "../media-uploader/media-icon.jsx";
import {getProductIllustrationUrl} from "./product-illustration.js";
import PageHeader from "./PageHeader.jsx";
import RelatedRecords from "./RelatedRecords.jsx";
import {ImagePreviewer} from "../image-previewer/index.jsx";
import {VideoPlayer} from "../video-player/index.jsx";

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
 const configFor=targetType=>relationConfig.find(item=>item.target_type===targetType);
 const targetVisible=targetType=>!hasRelationConfig||(Boolean(configFor(targetType))&&configFor(targetType).is_visible!==false);
 const allowedRelatedTypes=detailRelationRules[record?.entity_type]||[];
 const otherRelated=related.filter(item=>allowedRelatedTypes.includes(item.entity_type)&&targetVisible(item.entity_type));
 const mediaRecord=record?.entity_type==="gallery";
 const productIllustration=getProductIllustrationUrl(record);
 if(loading||region.loading)return <PageSkeleton variant="detail"/>;
 return <main className="page-shell home-page home-detail-page">
  <PageHeader to={type==="gallery"?"/list?type=gallery":"/list?type="+encodeURIComponent(type||"")} label="Back to list" className="detail-page-header" linkClassName="detail-back-link"/>
  {error?<Card className="detail-state"><p className="muted">{error}</p><Link className="button button-quiet button-medium" to="/">{t("Home")}</Link></Card>:record&&<>
   <Card size="large" className={"detail-card detail-card-rich detail-card-"+record.entity_type}>
    <div className={"detail-identity detail-identity-"+record.entity_type}>
     {mediaRecord&&record.signed_url
      ?record.file_type==="Video"?<VideoPlayer className="detail-primary-media" src={record.signed_url} controls playsInline preload="metadata"/>:record.file_type==="Document"?<Icon className="detail-item-icon" name="file" size={52}/>:record.file_type==="Icon"?<MediaIcon className="detail-item-icon" src={record.signed_url} size={52}/>:<ImagePreviewer className="detail-primary-media" src={record.signed_url} alt={record.name||""}/>
      :productIllustration?<ImagePreviewer className="detail-product-illustration" src={productIllustration} alt={record.name||""}/>:record.icon_url?<MediaIcon className="detail-item-icon" src={record.icon_url} size={52}/>:<Icon className="detail-item-icon" name={getContentIconName(record,record.entity_type)} size={52}/>}
     <div className="detail-identity-copy"><h1 className="ui-heading">{record.name}</h1>{record.description&&<p className="detail-description">{record.description}</p>}</div>
    </div>
   </Card>
   {otherRelated.length>0&&<RelatedRecords records={otherRelated} relationConfig={relationConfig} sourceType={record.entity_type}/>}
  </>}
 </main>;
}
