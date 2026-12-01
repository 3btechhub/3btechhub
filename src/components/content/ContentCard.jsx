import React from "react";
import {Link} from "react-router-dom";
import {MediaIcon} from "../media-uploader/media-icon.jsx";
import {Icon,getContentIconName} from "../../elements/icon/index.jsx";
import {getProductIllustrationUrl} from "./product-illustration.js";

function RecordMark({record,size=28}) {
  return record.icon_url
    ? <MediaIcon src={record.icon_url} size={size}/>
    : <Icon name={getContentIconName(record,record.entity_type)} size={size}/>;
}

function DetailLink({record,className,children}) {
  const to="/home/detail?type="+encodeURIComponent(record.entity_type)+"&id="+encodeURIComponent(record.id);
  return <Link className={className} to={to}>{children}</Link>;
}

export function ProfileCardActions({record}) {
  const to="/home/detail?type="+encodeURIComponent(record.entity_type)+"&id="+encodeURIComponent(record.id);
  const whatsappNumber=String(record.whatsapp||"").replace(/[^0-9]/g,"");
  return <div className="profile-card-actions">
    <Link className="button button-quiet button-small" to={to}><Icon name="action-open" size={16}/>View Details</Link>
    {record.entity_type==="workshop"&&record.map_url&&<a className="button button-quiet button-small" href={record.map_url} target="_blank" rel="noreferrer"><Icon name="action-detail-map" size={16}/>Open map</a>}
    {record.entity_type==="technician"&&record.phone_number&&<a className="button button-success button-small" href={"tel:"+record.phone_number}><Icon name="action-detail-call" size={16}/>Call</a>}
    {record.entity_type==="technician"&&whatsappNumber&&<a className="button button-success button-small" href={"https://wa.me/"+whatsappNumber} target="_blank" rel="noreferrer"><Icon name="action-detail-whatsapp" size={16}/>WhatsApp</a>}
    {record.entity_type==="technician"&&record.email&&<a className="button button-quiet button-small" href={"mailto:"+record.email}>Email</a>}
  </div>;
}

export default function ContentCard({record,displayFields=null,compact=false}) {
  if (!record?.id || !record?.entity_type) return null;
  const type=record.entity_type;
  const title=<strong>{record.name}</strong>;
  const productImage=getProductIllustrationUrl(record);
  if(compact){
    const showName=!Array.isArray(displayFields)||displayFields.includes("Name");
    const showIcon=!Array.isArray(displayFields)||displayFields.includes("Icon");
    const showMedia=!Array.isArray(displayFields)||displayFields.includes("Media");
    const compactContent=<>
      {type==="media"&&showMedia&&record.signed_url
        ?<span className="detail-tile-mark">{record.file_type==="Video"
          ?<video src={record.signed_url} muted playsInline preload="metadata"/>
          :<img src={record.signed_url} alt={record.name||""} loading="lazy"/>}</span>
        :showIcon&&<span className="detail-tile-mark">{productImage?<img className="product-illustration" src={productImage} alt={record.name||""} loading="lazy"/>:<RecordMark record={record} size={34}/>}</span>}
      {showName&&title}
    </>;
    if(type==="workshop"||type==="technician")return <article className={"content-tile detail-tile home-list-card home-list-card-"+type+" profile-card-shell"}>
      <DetailLink record={record} className="profile-card-main">{compactContent}</DetailLink>
      <ProfileCardActions record={record}/>
    </article>;
    return <DetailLink record={record} className={"content-tile detail-tile home-list-card home-list-card-"+type}>{compactContent}</DetailLink>;
  }
  if(Array.isArray(displayFields)){
    const extra=displayFields.filter(field=>field!=="Name");
    const displayContent=<>
      {displayFields.includes("Media")&&type==="media"&&record.signed_url&&(record.file_type==="Video"
        ?<video src={record.signed_url} muted playsInline preload="metadata"/>
        :record.file_type==="Document"?<Icon name="file-text" size={30}/>:<img src={record.signed_url} alt={record.name||""} loading="lazy"/>)}
      {displayFields.includes("Icon")&&record.icon_url&&<MediaIcon src={record.icon_url} size={30}/>}
      {displayFields.includes("Name")&&title}
      {extra.map(field=>{
        const value=field==="Description"?record.description
          :field==="Location"?record.location
          :field==="Skills / Expertise"?record.skill
          :field==="Contact Type"?record.type
          :field==="Media Type"?record.file_type
          :null;
        return value?<span className="content-tile-summary" key={field}>{value}</span>:null;
      })}
    </>;
    if(type==="workshop"||type==="technician")return <article className={"content-tile home-list-card home-list-card-"+type+" profile-card-shell"}>
      <DetailLink record={record} className="profile-card-main">{displayContent}</DetailLink>
      <ProfileCardActions record={record}/>
    </article>;
    return <DetailLink record={record} className={"content-tile home-list-card home-list-card-"+type}>{displayContent}</DetailLink>;
  }

  if(type==="media") {
    return <DetailLink record={record} className="gallery-tile home-list-card home-list-card-gallery">
      {record.file_type==="Video"
        ? <video src={record.signed_url} muted playsInline preload="metadata"/>
        : record.file_type==="Document"?<Icon name="file-text" size={34}/>:<img src={record.signed_url} alt={record.name||"Gallery image"} loading="lazy"/>}
      <span className="gallery-media-caption">
        {title}
        {record.file_type==="Video"&&<span className="gallery-media-type">Video</span>}
      </span>
    </DetailLink>;
  }

  if(type==="what_we_do") {
    return <DetailLink record={record} className="content-tile home-list-card home-list-card-category">
      <RecordMark record={record} size={36}/>
      {title}
    </DetailLink>;
  }

  if(type==="related_products") {
    return <DetailLink record={record} className="content-tile home-list-card home-list-card-family">
      {productImage?<img className="content-product-illustration" src={productImage} alt={record.name||""} loading="lazy"/>:<RecordMark record={record} size={32}/>}
      {title}
    </DetailLink>;
  }

  if(type==="our_services") {
    return <DetailLink record={record} className="content-tile home-list-card home-list-card-service">
      <span className="home-list-card-heading">{title}<RecordMark record={record} size={24}/></span>
      {record.description&&<span className="content-tile-summary">{record.description}</span>}
    </DetailLink>;
  }

  if(type==="our_products") {
    return <DetailLink record={record} className="content-tile home-list-card home-list-card-product">
      <span className="home-list-product-mark">{productImage?<img className="content-product-illustration" src={productImage} alt={record.name||""} loading="lazy"/>:<RecordMark record={record} size={34}/>}</span>
      <span className="home-list-card-heading">{title}</span>
      {record.description&&<span className="content-tile-summary">{record.description}</span>}
    </DetailLink>;
  }

  if(type==="workshop") {
    return <article className="content-tile home-list-card home-list-card-workshop profile-card-shell">
      <DetailLink record={record} className="profile-card-main">
        <span className="home-list-card-heading"><RecordMark record={record} size={28}/>{title}</span>
        {record.location&&<span className="home-list-meta"><Icon name="Location" size={15}/>{record.location}</span>}
        {record.description&&<span className="content-tile-summary">{record.description}</span>}
      </DetailLink>
      <ProfileCardActions record={record}/>
    </article>;
  }

  if(type==="technician") {
    return <article className="content-tile home-list-card home-list-card-technician profile-card-shell">
      <DetailLink record={record} className="profile-card-main">
        <span className="home-list-card-heading"><RecordMark record={record} size={30}/>{title}</span>
        {record.skill&&<span className="home-list-meta"><Icon name="Skills" size={15}/>{record.skill}</span>}
        {record.description&&<span className="content-tile-summary">{record.description}</span>}
      </DetailLink>
      <ProfileCardActions record={record}/>
    </article>;
  }

  return <DetailLink record={record} className="content-tile content-tile-minimal home-list-card">
    <span className="content-tile-title">{title}<RecordMark record={record}/></span>
  </DetailLink>;
}

export function ContactGroupCard({group,displayFields=null}) {
  const items=group.items||[];
  const phone=items.find(item=>item.type==="Phone Number");
  const whatsapp=items.find(item=>item.type==="WhatsApp");
  const map=items.find(item=>item.type==="Map");
  const primary=phone||whatsapp||map||items[0];
  if(!primary?.id)return null;
  const showName=!Array.isArray(displayFields)||displayFields.includes("Name");
  const showType=!Array.isArray(displayFields)||displayFields.includes("Contact Type");
  const showIcon=!Array.isArray(displayFields)||displayFields.includes("Icon");
  const showActions=!Array.isArray(displayFields)||displayFields.includes("Contact Action");
  return <article className="content-tile home-list-card home-list-card-contact">
    {showName&&<Link className="home-list-card-heading home-list-contact-heading" to={"/home/detail?type=contact&id="+encodeURIComponent(primary.id)}>
      <strong>{group.name}</strong>
      {showIcon&&<RecordMark record={{...primary,entity_type:"contact"}} size={24}/>}
    </Link>}
    {!showName&&showIcon&&<RecordMark record={{...primary,entity_type:"contact"}} size={24}/>}
    {showType&&<div className="home-list-meta">{items.map(item=><span key={item.id}>{item.type}</span>)}</div>}
    {showActions&&<div className="contact-shortcuts">
      {phone&&<a className="button button-success button-small" href={"tel:"+phone.value}>Call</a>}
      {whatsapp&&<a className="button button-success button-small" href={"https://wa.me/"+whatsapp.value.replace(/[^0-9]/g,"")} target="_blank" rel="noreferrer">WhatsApp</a>}
      {map&&<a className="button button-quiet button-small" href={map.value} target="_blank" rel="noreferrer">Open map</a>}
    </div>}
  </article>;
}