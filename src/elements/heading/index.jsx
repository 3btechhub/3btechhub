import React from "react";
import {useLanguage} from "../../services/language.js";
import {Icon} from "../icon/index.jsx";
export function Heading({ level=2, children }) { const Tag = `h${Math.min(6, Math.max(1, level))}`;const{t}=useLanguage();return <Tag className="ui-heading"><span>{typeof children==="string"?t(children):children}</span>{typeof children==="string"&&<Icon name={children} size={20}/>}</Tag>; }