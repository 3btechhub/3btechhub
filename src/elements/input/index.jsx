import React from "react";
import {useLanguage} from "../../services/language.js";
export function Input({ label, size="medium", ...props }) { const{t}=useLanguage();return <label className="field-stack"><span className="field-label">{t(label)}</span><input className={`input input-${size}`} {...props} /></label>; }