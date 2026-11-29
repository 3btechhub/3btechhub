import React from "react";
import {Link} from "react-router-dom";
import {useLanguage} from "../../services/language.js";

export default function PageHeader({to,label,className="page-intro",linkClassName="list-back-link",children}) {
  const {t}=useLanguage();
  return <div className={className}>
    {to&&<Link to={to} className={linkClassName}>← {t(label||"Back")}</Link>}
    {children}
  </div>;
}
