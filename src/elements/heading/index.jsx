import React from "react";
import {useLanguage} from "../../services/language.js";
export function Heading({ level=2, children }) { const Tag = `h${Math.min(6, Math.max(1, level))}`;const{t}=useLanguage();return <Tag>{typeof children==="string"?t(children):children}</Tag>; }