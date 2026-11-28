import React from "react";
import {useLanguage} from "../../services/language.js";
import {Icon} from "../icon/index.jsx";
export function Input({ label, size="medium", ...props }) { const{t}=useLanguage();return <label className="field-stack"><span className="field-label field-label-icon"><span>{t(label)}</span><Icon name={label} size={16}/></span><input className={`input input-${size}`} {...props} /></label>; }