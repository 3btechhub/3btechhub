import React from "react";
export function MediaIcon({src,size=24,className=""}){
 if(!src)return null;
 return <span aria-hidden="true" className={`media-icon ${className}`} style={{width:size,height:size,maskImage:`url("${src}")`,WebkitMaskImage:`url("${src}")`}}/>;
}
