import React from "react";
import {useLanguage} from "../../services/language.js";
export function LanguageSelector(){const{language,setLanguage,t}=useLanguage();return <label className="field-stack"><span className="field-label">{t("Language")}</span><select className="input input-medium" value={language} onChange={event=>setLanguage(event.target.value)}><option value="en">English</option><option value="bn">বাংলা</option><option value="ar">العربية</option></select></label>;}
