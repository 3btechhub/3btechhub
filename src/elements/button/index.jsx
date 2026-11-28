import React from "react";
import {useLanguage} from "../../services/language.js";
import {Icon} from "../icon/index.jsx";
const actionIcon={Save:"save",Create:"create",Cancel:"cancel",Delete:"delete",Edit:"edit",Logout:"logout",Login:"login",Search:"search",Call:"call",Activate:"success",Deactivate:"warning"};
export function Button({ size="medium", variant="primary", children, ...props }) {
 const{t}=useLanguage();const key=typeof children==="string"?children:"";
 return <button className={`button button-${size} button-${variant}`} {...props}>{actionIcon[key]&&<Icon name={actionIcon[key]} size={16}/ >}{typeof children==="string"?t(children):children}</button>;
}