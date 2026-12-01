import React,{useId,useMemo,useState} from "react";
import {useLanguage} from "../../services/language.js";
import {Icon} from "../icon/index.jsx";
export function Selector({label,options=[],searchable=false,searchPlaceholder,...props}){
 const{t}=useLanguage(),[query,setQuery]=useState(""),id=useId();
 const visibleOptions=useMemo(()=>searchable?options.filter(option=>String(option.label??option.value??option).toLocaleLowerCase().includes(query.toLocaleLowerCase())):options,[options,searchable,query]);
 return <div className="field-stack">
  <label className="field-label field-label-icon" htmlFor={id}><span>{t(label)}</span><Icon name={label} size={16}/></label>
  {searchable&&<input className="input input-small" type="search" value={query} onChange={event=>setQuery(event.target.value)} placeholder={t(searchPlaceholder||"Search options")} aria-label={t(label)+" search"}/>}
  <select id={id} className="input input-medium" {...props}>{visibleOptions.map(option=><option key={option.value||option} value={option.value||option}>{t(option.label||option)}</option>)}</select>
 </div>;
}