import React from "react";
import {useLanguage} from "../../services/language.js";
import {Icon} from "../icon/index.jsx";
export function Card({ size="medium", title, iconName, children, className="" }) {
  const{t}=useLanguage();
  return <section className={`card card-${size} ${className}`}>{title && <h2 className="card-title"><span>{t(title)}</span><Icon name={iconName||title} size={20}/></h2>}{children}</section>;
}