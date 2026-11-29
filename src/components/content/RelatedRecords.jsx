import React from "react";
import ContentCard from "./ContentCard.jsx";
import ContentGrid from "./ContentGrid.jsx";

export default function RelatedRecords({records=[]}) {
  const visible=(records||[]).filter(entry=>entry?.item?.id&&entry?.entity_type!=="contact")
    .map(entry=>({...entry.item,entity_type:entry.entity_type||entry.item.entity_type}));
  if(!visible.length)return null;
  return <ContentGrid className="detail-related-grid">
    {visible.map(record=><ContentCard key={record.entity_type+record.id} record={record}/>)}
  </ContentGrid>;
}
