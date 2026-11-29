import React from "react";
import {Link} from "react-router-dom";
import {useLanguage} from "../../services/language.js";

export default function PageHeader({to,label,className="page-intro",children}) {
  const {t}=useLanguage();
  return <div className={className}>
    {to&&<Link to={to} className="list-back-link">← {t(label||"Back")}</Link>}
    {children}
  </div>;
}
