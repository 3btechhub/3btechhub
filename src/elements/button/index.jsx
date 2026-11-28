import React from "react";
import {useLanguage} from "../../services/language.js";
export function Button({ size="medium", variant="primary", children, ...props }) { const{t}=useLanguage();return <button className={`button button-${size} button-${variant}`} {...props}>{typeof children==="string"?t(children):children}</button>; }