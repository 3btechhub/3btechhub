import React from "react";
import {useLanguage} from "../../services/language.js";
export function Card({ size="medium", title, children, className="" }) {
  const{t}=useLanguage();
  return <section className={`card card-${size} ${className}`}>{title && <h2>{t(title)}</h2>}{children}</section>;
}