import React from "react";
import {useLanguage} from "../../services/language.js";
import {Icon} from "../icon/index.jsx";
const actionIcon={Save:"save",Create:"create",Cancel:"cancel",Delete:"delete",Edit:"edit",Logout:"logout",Login:"login",Search:"search",Call:"call",Activate:"success",Deactivate:"warning"};
const semanticVariant={Save:"success", "Save Changes":"success",Create:"success",Upload:"success",Activate:"success",Call:"success",WhatsApp:"success",Delete:"danger",Remove:"danger",Deactivate:"danger",Cancel:"quiet",Close:"quiet",Back:"quiet",Logout:"quiet"};
export function Button({ size="medium", variant, children, ...props }) {
 const{t}=useLanguage();const key=typeof children==="string"?children:"";
 const resolvedVariant=semanticVariant[key]||variant||"primary";
 return <button className={`button button-${size} button-${resolvedVariant}`} {...props}>{actionIcon[key]&&<Icon name={actionIcon[key]} size={16}/ >}{typeof children==="string"?t(children):children}</button>;
}
