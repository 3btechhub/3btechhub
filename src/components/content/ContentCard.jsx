import React from "react";
import {Link} from "react-router-dom";
import {MediaIcon} from "../media-uploader/media-icon.jsx";
import {Icon,getContentIconName} from "../../elements/icon/index.jsx";
import {getProductIllustrationUrl} from "./product-illustration.js";
import {ImagePreviewer} from "../image-previewer/index.jsx";
import {VideoPlayer} from "../video-player/index.jsx";

function RecordMark({record,size=28}) {
  return record.icon_url
    ? <MediaIcon src={record.icon_url} size={size}/>
    : <Icon name={getContentIconName(record,record.entity_type)} size={size}/>;
}

function DetailLink({record,className,children}) {
  const to="/detail?type="+encodeURIComponent(record.entity_type)+"&id="+encodeURIComponent(record.id);
  return <Link className={className} to={to}>{children}</Link>;
}

export function ProfileCardActions({record}) {
  const to="/detail?type="+encodeURIComponent(record.entity_type)+"&id="+encodeURIComponent(record.id);
  const phone=String(record.phone_number||"").replace(/[^0-9+]/g,"");
  const phoneValid=/^\+?[1-9]\d{7,14}$/.test(phone);
  let whatsappDigits="";
  try{const url=new URL(record.whatsapp);if(url.protocol==="https:"&&url.hostname==="wa.me"){const number=url.pathname.replace(/[^0-9]/g,"");if(number.length>=8&&number.length<=15)whatsappDigits=number;}}catch{}
  const whatsappValid=Boolean(whatsappDigits);
  const email=String(record.email||"").trim();
  const emailValid=/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  const mapUrl=record.map||record.map_url||"";
  let mapValid=false;
  try{const map=new URL(mapUrl);mapValid=map.protocol==="https:"||map.protocol==="http:";}catch{}
  const isWorkshop=record.entity_type==="workshop";
  const hasTechnicianActions=record.entity_type==="technician"&&(phoneValid||whatsappValid||emailValid);
  if(!isWorkshop&&!hasTechnicianActions)return null;
  return <div className="profile-card-actions">
    {isWorkshop&&<Link className="button button-quiet button-small" to={to}><Icon name="action-open" size={16}/>View Details</Link>}
    {isWorkshop&&mapValid&&<a className="button button-quiet button-small" href={mapUrl} target="_blank" rel="noreferrer"><Icon name="action-detail-map" size={16}/>Open Map</a>}
    {record.entity_type==="technician"&&phoneValid&&<a className="button button-success button-small" href={"tel:"+phone}><Icon name="action-detail-call" size={16}/>Call</a>}
    {record.entity_type==="technician"&&whatsappValid&&<a className="button button-success button-small" href={"https://wa.me/"+whatsappDigits} target="_blank" rel="noreferrer"><Icon name="action-detail-whatsapp" size={16}/>WhatsApp</a>}
    {record.entity_type==="technician"&&emailValid&&<a className="button button-quiet button-small" href={"mailto:"+email}>Email</a>}
  </div>;
}

export default function ContentCard({record,displayFields=null,compact=false}) {
  if (!record?.id || !record?.entity_type) return null;
  const type=record.entity_type;
  const skillText=Array.isArray(record.skill)?record.skill.join(", "):record.skill;
  const title=<strong>{record.name}</strong>;
  const productImage=getProductIllustrationUrl(record);
  if(compact){
    const showName=!Array.isArray(displayFields)||displayFields.includes("Name");
    const showIcon=!Array.isArray(displayFields)||displayFields.includes("Icon");
    const showMedia=!Array.isArray(displayFields)||displayFields.includes("Media");
    const compactContent=<>
      {type==="gallery"&&showMedia&&record.signed_url
        ?<span className="detail-tile-mark">{record.file_type==="Video"
          ?<VideoPlayer src={record.signed_url} muted playsInline preload="metadata"/>
          :record.file_type==="Icon"?<MediaIcon src={record.signed_url} size={34}/>:record.file_type==="Document"?<Icon name="file" size={30}/>:<ImagePreviewer src={record.signed_url} alt={record.name||""}/>}</span>
        :showIcon&&<span className="detail-tile-mark">{productImage?<ImagePreviewer className="product-illustration" src={productImage} alt={record.name||""}/>:<RecordMark record={record} size={34}/>}</span>}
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
      {displayFields.includes("Media")&&type==="gallery"&&record.signed_url&&(record.file_type==="Video"
        ?<VideoPlayer src={record.signed_url} muted playsInline preload="metadata"/>
        :record.file_type==="Document"?<Icon name="file" size={30}/>:record.file_type==="Icon"?<MediaIcon src={record.signed_url} size={30}/>:<ImagePreviewer src={record.signed_url} alt={record.name||""}/>)}
      {displayFields.includes("Icon")&&record.icon_url&&<MediaIcon src={record.icon_url} size={30}/>}
      {displayFields.includes("Name")&&title}
      {extra.map(field=>{
        const value=field==="Description"?record.description
          :field==="Location"?record.location
          :(field==="Skill"||field==="Skills / Expertise")?skillText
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

  if(type==="gallery") {
    return <DetailLink record={record} className="gallery-tile home-list-card home-list-card-gallery">
      {record.file_type==="Video"
        ? <VideoPlayer src={record.signed_url} muted playsInline preload="metadata"/>
        : record.file_type==="Document"?<Icon name="file" size={34}/>:record.file_type==="Icon"?<MediaIcon src={record.signed_url} size={40}/>:<ImagePreviewer src={record.signed_url} alt={record.name||"Gallery image"}/>}
      <span className="gallery-media-caption">
        {title}
        {record.file_type==="Video"&&<span className="gallery-media-type">Video</span>}
      </span>
    </DetailLink>;
  }

  if(type==="service") {
    return <DetailLink record={record} className="content-tile home-list-card home-list-card-category">
      <RecordMark record={record} size={36}/>
      {title}
    </DetailLink>;
  }

  if(type==="product") {
    return <DetailLink record={record} className="content-tile home-list-card home-list-card-family">
      {productImage?<ImagePreviewer className="content-product-illustration" src={productImage} alt={record.name||""}/>:<RecordMark record={record} size={32}/>}
      {title}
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
        {skillText&&<span className="home-list-meta"><Icon name="Skills" size={15}/>{skillText}</span>}
        {record.description&&<span className="content-tile-summary">{record.description}</span>}
      </DetailLink>
      <ProfileCardActions record={record}/>
    </article>;
  }

  return <DetailLink record={record} className="content-tile content-tile-minimal home-list-card">
    <span className="content-tile-title">{title}<RecordMark record={record}/></span>
  </DetailLink>;
}

