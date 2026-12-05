import React from "react";

export const RELATION_MODULE_OPTIONS=[
 "Audit","Region","Language","Theme","Setting","Relation","Service Category",
 "Product Category","Product","Workshop","Technician","Gallery","Photo","Video",
 "Icon","User","Role","Permission"
];

export function RelationForm({form,onChange,sourceOptions,targetOptions,moduleOptions=RELATION_MODULE_OPTIONS,t}){
 const recordSelect=(label,key,options)=>(
  <label className="field-stack" key={key}>
   <span className="field-label">{t(label)}</span>
   <select className="input input-medium" value={form[key]||""} required onChange={event=>onChange(key,event.target.value)}>
    <option value="">Select</option>
    {options.map(option=><option key={option.value} value={option.value}>{option.label}</option>)}
   </select>
  </label>
 );
 return <>
  <label className="field-stack">
   <span className="field-label">{t("Source Module")}</span>
   <select className="input input-medium" value={form.source_module||""} required onChange={event=>onChange("source_module",event.target.value)}>
    <option value="">Select</option>
    {moduleOptions.map(option=><option key={option} value={option}>{t(option)}</option>)}
   </select>
  </label>
  {recordSelect("Source Record","source_id",sourceOptions)}
  <label className="field-stack">
   <span className="field-label">{t("Target Module")}</span>
   <select className="input input-medium" value={form.target_module||""} required onChange={event=>onChange("target_module",event.target.value)}>
    <option value="">Select</option>
    {moduleOptions.map(option=><option key={option} value={option}>{t(option)}</option>)}
   </select>
  </label>
  {recordSelect("Target Record","target_id",targetOptions)}
  <label className="field-stack">
   <span className="field-label">{t("Relation Type")}</span>
   <input className="input input-medium" type="text" value={form.relation_type||""} required onChange={event=>onChange("relation_type",event.target.value)}/>
  </label>
 </>;
}
