import React from "react";
export function ImagePreviewer({src,alt="",className="",loading="lazy",fit="cover"}){
 if(!src)return null;
 return <img className={className} src={src} alt={alt} loading={loading} style={{objectFit:fit}}/>;
}