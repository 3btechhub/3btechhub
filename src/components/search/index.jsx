import React from "react";
import {useLanguage} from "../../services/language.js";
export function Search({value,onChange,placeholder="Search this list",label="Search"}){
 const{t}=useLanguage();
 return <label className="directory-search"><span className="directory-control-label">{t(label)}</span><input className="input input-medium" type="search" value={value} onChange={event=>onChange(event.target.value)} placeholder={t(placeholder)} aria-label={t(placeholder)}/></label>;
}
