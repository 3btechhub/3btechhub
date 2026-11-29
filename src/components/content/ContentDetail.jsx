import React,{useEffect,useState} from "react";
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

function ContactAction({item}) {
  const {t}=useLanguage();
  if(item.type==="Map")return <a className="button button-quiet button-medium" href={item.value} target="_blank" rel="noreferrer"><Icon name="action-detail-map"/>{t("Open map")}</a>;
  if(item.type==="Phone Number")return <a className="button button-quiet button-medium" href={"tel:"+item.value}><Icon name="action-detail-call"/>{t("Call")}</a>;
  if(item.type==="WhatsApp")return <a className="button button-quiet button-medium" href={"https://wa.me/"+item.value.replace(/[^0-9]/g,"")} target="_blank" rel="noreferrer"><Icon name="action-detail-whatsapp"/>{t("WhatsApp")}</a>;
  return null;
}

export default function ContentDetail() {
  const [params]=useSearchParams(),type=params.get("type"),id=params.get("id");
  const [context,setContext]=useState(null),[loading,setLoading]=useState(true),[error,setError]=useState("");
  const region=useRegion(),{t}=useLanguage();

  useEffect(()=>{
    let active=true;
    async function load() {
      if(region.loading)return;
      if(!type||!id){setError(t("The requested record was not found."));setLoading(false);return;}
      setLoading(true);setError("");setContext(null);
      try {
        const data=await fetchVisibleRecordContext(type,id,region.slug);
        if(!active)return;
        if(!data)setError(t("The requested record was not found."));
        else setContext(data);
      } catch {
        if(active)setError(t("The requested record was not found."));
      } finally {
        if(active)setLoading(false);
      }
    }
    load();
    return()=>{active=false;};
  },[type,id,region.slug,region.loading,t]);

  if(loading||region.loading)return <PageSkeleton variant="home-detail"/>;
  const record=context?.record,related=context?.related||[];
  const contacts=related.filter(entry=>entry.entity_type==="contact").map(entry=>entry.item);
  const contactItems=record?.entity_type==="contact"?[record]:contacts;

  return <main className="page-shell home-page home-detail-page">
    <PageHeader to="/home/list" label="Back to directory" className="detail-page-header" linkClassName="detail-back-link"/>
    {error?<Card className="detail-state">
      <p className="muted">{error}</p>
      <Link className="button button-quiet button-medium" to="/home/overview">{t("Home")}</Link>
    </Card>:record&&<>
      <Card size="large" className="detail-card detail-card-minimal">
        <h1 className="ui-heading">
          <span>{record.name}</span>
          {record.icon_url?<MediaIcon className="detail-item-icon" src={record.icon_url} size={42}/>:<Icon className="detail-item-icon" name={getContentIconName(record,record.entity_type)} size={42}/>}
        </h1>
        {record.description&&<p className="detail-description">{record.description}</p>}
        <div className="detail-facts">
          {record.location&&<div><span>{t("Location")}</span><strong>{record.location}</strong></div>}
          {record.skill&&<div><span>{t("Skills")}</span><strong>{record.skill}</strong></div>}
          {record.type&&<div><span>{t("Contact type")}</span><strong>{t(record.type)}</strong></div>}
        </div>
        {contactItems.length>0&&<div className="detail-actions" aria-label={t("Contact actions")}>
          {contactItems.map(item=><ContactAction key={item.id} item={item}/>)}
        </div>}
      </Card>
      <RelatedRecords records={related}/>
    </>}
  </main>;
}
