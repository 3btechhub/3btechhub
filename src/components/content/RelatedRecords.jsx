import React from "react";
import {useLanguage} from "../../services/language.js";
import ContentCard,{ContactGroupCard} from "./ContentCard.jsx";
import ContentGrid from "./ContentGrid.jsx";

const groupLabels={
 what_we_do:"Related What We Do",
 related_products:"Related Products",
 our_services:"Related Services",
 our_products:"Related Products",
 workshop:"Related Workshops",
 technician:"Related Technicians",
 contact:"Contact Actions",
 media:"Related Gallery Media"
};

export default function RelatedRecords({records=[],relationConfig=[],sourceType=""}) {
 const {t}=useLanguage();
 const configMap=new Map((relationConfig||[]).map(item=>[item.target_type,item]));
 const visible=(records||[]).filter(entry=>entry?.item?.id)
  .filter(entry=>!configMap.has(entry.entity_type)||(configMap.get(entry.entity_type).is_visible!==false&&(configMap.get(entry.entity_type).display_fields||[]).length>0))
  .map(entry=>({...entry.item,entity_type:entry.entity_type||entry.item.entity_type}));
 const groups=new Map();
 visible.forEach(record=>{if(!groups.has(record.entity_type))groups.set(record.entity_type,[]);groups.get(record.entity_type).push(record);});
 if(!groups.size)return null;
 const ordered=[...groups.entries()].sort(([a],[b])=>(configMap.get(a)?.display_order??999)-(configMap.get(b)?.display_order??999));
 return <div className="detail-related-groups">
  {ordered.map(([type,items])=>{
   const fields=configMap.get(type)?.display_fields||null;
   return <section className="detail-related-group" key={type}>
    <h3>{t(type==="media"&&sourceType==="media"?"Related Media":groupLabels[type]||"Related records")}</h3>
    <ContentGrid className="detail-related">{type==="contact"?[...items.reduce((map,item)=>{const key=item.name||"Contact";if(!map.has(key))map.set(key,{name:key,items:[]});map.get(key).items.push(item);return map;},new Map()).values()].map(group=><ContactGroupCard key={group.name} group={group} displayFields={fields}/>):items.map(record=><ContentCard key={record.entity_type+record.id} record={record} displayFields={fields} compact/>)}</ContentGrid>
   </section>;
  })}
 </div>;
}
