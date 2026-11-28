import React from "react";
import {useLanguage} from "../../services/language.js";
import {Icon} from "../icon/index.jsx";
export function Selector({ label, options=[], ...props }) { const{t}=useLanguage();return <label className="field-stack"><span className="field-label field-label-icon"><span>{t(label)}</span><Icon name={label} size={16}/></span><select className="input input-medium" {...props}>{options.map(option=><option key={option.value||option} value={option.value||option}>{t(option.label||option)}</option>)}</select></label>; }