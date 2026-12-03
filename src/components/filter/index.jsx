import React from "react";
import {useLanguage} from "../../services/language.js";
export function Filter({value,onChange,options=[],label="Filter",allLabel="All"}){
 const{t}=useLanguage();
 return <label className="directory-filter directory-filter-specific"><span className="directory-control-label">{t(label)}</span><select className="input input-medium" value={value} onChange={event=>onChange(event.target.value)} aria-label={t("Filter records")}><option value="all">{t(allLabel)}</option>{options.map(option=><option key={option} value={option}>{t(option)}</option>)}</select></label>;
}
