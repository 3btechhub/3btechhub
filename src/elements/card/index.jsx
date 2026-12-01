import React from "react";
import {useLanguage} from "../../services/language.js";
import {Icon} from "../icon/index.jsx";
export function Card({size="medium",title,iconName,children,className="",background,padding,border,radius,shadow}){
 const{t}=useLanguage();
 const style={...(background?{background}:{}),...(padding?{padding}:{}),...(border?{border}:{}),...(radius?{borderRadius:radius}:{}),...(shadow?{boxShadow:shadow}:{})};
 return <section className={"card card-"+size+" "+className} style={style}>
  {title&&<h2 className="card-title"><span>{t(title)}</span><Icon name={iconName||title} size={20}/></h2>}
  {children}
 </section>;
}