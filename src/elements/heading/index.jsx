import React from "react";
import {useLanguage} from "../../services/language.js";
export function Heading({level=2,children,align="start",size,weight}){
 const Tag="h"+Math.min(6,Math.max(1,Number(level)||2));
 const{t}=useLanguage();
 const style={textAlign:align,...(size?{fontSize:size}:{}),...(weight?{fontWeight:weight}:{})};
 return <Tag className="ui-heading" style={style}>{typeof children==="string"?t(children):children}</Tag>;
}