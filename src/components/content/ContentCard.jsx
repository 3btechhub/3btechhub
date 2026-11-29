import React from "react";
import {Link} from "react-router-dom";
import {MediaIcon} from "../media-uploader/media-icon.jsx";
import {Icon,getContentIconName} from "../../elements/icon/index.jsx";

export default function ContentCard({record}) {
  if (!record?.id || !record?.entity_type) return null;
  const to="/home/detail?type="+encodeURIComponent(record.entity_type)+"&id="+encodeURIComponent(record.id);
  return <Link className="content-tile content-tile-minimal" to={to} aria-label={record.name||"Open record"}>
    <span className="content-tile-title">
      <strong>{record.name}</strong>
      {record.icon_url?<MediaIcon src={record.icon_url} size={28}/>:<Icon name={getContentIconName(record,record.entity_type)} size={28}/>}
    </span>
  </Link>;
}
