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

export default function ContentCard({record,displayFields=null,compact=false}) {
  if (!record?.id || !record?.entity_type) return null;
  const type=record.entity_type;
  const title=<strong>{record.name}</strong>;
  const productImage=getProductIllustrationUrl(record);
  if(compact){
    const showName=!Array.isArray(displayFields)||displayFields.includes("Name");
    const showIcon=!Array.isArray(displayFields)||displayFields.includes("Icon");
    const showMedia=type==="gallery";
    const compactContent=<>
      {type==="gallery"&&showMedia&&record.signed_url
        ?<span className="detail-tile-mark">{record.file_type==="Video"
          ?<VideoPlayer src={record.signed_url} muted playsInline preload="metadata"/>
          :record.file_type==="Icon"?<MediaIcon src={record.signed_url} size={34}/>:record.file_type==="Document"?<Icon name="file" size={30}/>:<ImagePreviewer src={record.signed_url} alt={record.name||""}/>}</span>
        :showIcon&&<span className="detail-tile-mark">{productImage?<ImagePreviewer className="product-illustration" src={productImage} alt={record.name||""}/>:<RecordMark record={record} size={34}/>}</span>}
      {showName&&title}
    </>;
    return <DetailLink record={record} className={"content-tile detail-tile home-list-card home-list-card-"+type}>{compactContent}</DetailLink>;
  }
  if(Array.isArray(displayFields)){
    const extra=displayFields.filter(field=>field!=="Name");
    const displayContent=<>
      {type==="gallery"&&record.signed_url&&(record.file_type==="Video"
        ?<VideoPlayer src={record.signed_url} muted playsInline preload="metadata"/>
        :record.file_type==="Document"?<Icon name="file" size={30}/>:record.file_type==="Icon"?<MediaIcon src={record.signed_url} size={30}/>:<ImagePreviewer src={record.signed_url} alt={record.name||""}/>)}
      {displayFields.includes("Icon")&&record.icon_url&&<MediaIcon src={record.icon_url} size={30}/>}
      {displayFields.includes("Name")&&title}
      {extra.map(field=>{
        const value=field==="Description"?record.description:field==="Slug"?record.slug:field==="Region"?record.region?.name:field==="Role"?record.role?.name:null;
        if(field==="Profile Picture"&&record.avatar_url)return <ImagePreviewer key={field} src={record.avatar_url} alt={record.name||""}/>;
        return value?<span className="content-tile-summary" key={field}>{value}</span>:null;
      })}
    </>;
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
        {record.description&&<span className="content-tile-summary">{record.description}</span>}
      </DetailLink>
    </article>;
  }

  if(type==="technician") {
    return <article className="content-tile home-list-card home-list-card-technician profile-card-shell">
      <DetailLink record={record} className="profile-card-main">
        <span className="home-list-card-heading"><RecordMark record={record} size={30}/>{title}</span>
        {record.description&&<span className="content-tile-summary">{record.description}</span>}
      </DetailLink>
      <ProfileCardActions record={record}/>
    </article>;
  }

  return <DetailLink record={record} className="content-tile content-tile-minimal home-list-card">
    <span className="content-tile-title">{title}<RecordMark record={record}/></span>
  </DetailLink>;
}

