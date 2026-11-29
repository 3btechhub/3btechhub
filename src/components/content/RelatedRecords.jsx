import React from "react";
import {useLanguage} from "../../services/language.js";
import ContentCard from "./ContentCard.jsx";
import ContentGrid from "./ContentGrid.jsx";

const groupLabels={what_we_do:"What We Do",related_products:"Related Products",our_services:"Our Services",our_products:"Our Products",workshop:"Workshops",technician:"Technicians",media:"Gallery"};

export default function RelatedRecords({records=[]}) {
 const {t}=useLanguage();
 const visible=(records||[]).filter(entry=>entry?.item?.id&&entry?.entity_type!=="contact")
  .map(entry=>({...entry.item,entity_type:entry.entity_type||entry.item.entity_type}));
 const groups=new Map();
 visible.forEach(record=>{if(!groups.has(record.entity_type))groups.set(record.entity_type,[]);groups.get(record.entity_type).push(record);});
 if(!groups.size)return null;
 return <div className="detail-related-groups">
  {[...groups.entries()].map(([type,items])=><section className="detail-related-group" key={type}>
   <h3>{t(groupLabels[type]||"Related records")}</h3>
   <ContentGrid className="detail-related">{items.map(record=><ContentCard key={record.entity_type+record.id} record={record}/>)}</ContentGrid>
  </section>)}
 </div>;
}
