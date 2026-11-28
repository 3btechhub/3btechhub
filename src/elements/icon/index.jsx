import React from "react";

const aliases={
  "Home":"nav-home","Account":"nav-account","Dashboard":"nav-dashboard-alt","Overview":"dash-overview",
  "Services":"section-services","Service":"record-service","service":"record-service","Products":"section-products","Product":"record-product","product":"record-product",
  "Workshop":"section-workshop","Workshops":"section-workshop","Technicians":"section-technicians","Technician":"record-technician","technicians":"record-technician",
  "Contacts":"section-contacts","Contact":"record-contact","contacts":"record-contact",
  "Region":"nav-region","Language":"nav-language","Theme":"nav-theme",
  "General":"dash-overview","Content":"dash-product","Administration":"dash-role","Customization":"dash-customization","Preference":"dash-preference","Settings":"dash-settings","Audits":"dash-audits","Relation":"dash-relation","Media":"dash-media","User":"dash-user","Users":"dash-user","Role":"dash-role","Roles":"dash-role","Permission":"dash-permission","Permissions":"dash-permission",
  "Login":"login","Email":"email","Password":"password","Name":"account","Slug":"edit","Description":"info","Category Name":"record-service","Category Slug":"edit","Category Description":"info","File Type":"media","File Picker":"upload","Url":"open","Visibility":"role","Source Type":"relation","Source Name":"relation","Target":"relation","Location":"location","Skills":"technician","Contact type":"contact","Reference":"file","All content":"filter","Back to Home":"nav-home","Back to directory":"home","Search by name…":"search","Phone Number":"phone","WhatsApp":"phone","Map":"map","Related information":"relation","Contact information":"contact","Existed List":"list","User Editor":"dash-user","Service Category Editor":"record-service","Service Category List Viewer":"list","Profile":"profile","Browse content":"products",
  "Save":"save","Create":"create","Cancel":"cancel","Delete":"delete","Edit":"edit","Logout":"logout","Search":"search","Call":"call","Open map":"map","Open":"open","Activate":"success","Deactivate":"warning"
};
const available=new Set([
  "home","account","dashboard","services","products","workshop","technician","contact","settings","customization","preference","audits","relation","media","user","role","permission","search","save","cancel","delete","edit","create","logout","region","language","theme","login","email","password","location","phone","map","call","open","close","menu","filter","refresh","success","warning","info","list","upload","download","eye","calendar","clock","file","profile",
  "section-services","section-products","section-workshop","section-technicians","section-contacts",
  "record-service","record-product","record-workshop","record-technician","record-contact",
  "nav-home","nav-account","nav-dashboard","nav-dashboard-alt","nav-region","nav-language","nav-theme","nav-open","nav-close","nav-services","nav-products","nav-technicians","nav-workshop",
  "dash-overview","dash-customization","dash-preference","dash-settings","dash-audits","dash-relation","dash-service","dash-product","dash-workshop","dash-technician","dash-contact","dash-media","dash-user","dash-role","dash-permission",
  "metric-service","metric-product","metric-workshop","metric-technician","metric-contact","metric-media","metric-users","metric-roles","metric-permissions","metric-relations",
  "detail-service","detail-product","detail-workshop","detail-technician","detail-contact","related-service","related-product","related-workshop","related-technician","action-detail-map","action-detail-call","action-detail-whatsapp",
  "list-service","list-product","list-workshop","list-technician","list-contact"
]);
export function Icon({name,size=18,className=""}){
 const key=aliases[name]||(available.has(name)?name:null);
 if(!key){if(import.meta.env.DEV)console.error(`[3B TECH HUB] Missing icon mapping: ${String(name)}`);return null;}
 const src=(import.meta.env.BASE_URL||"/")+"assets/icons/"+key+".svg";
 return <span aria-hidden="true" className={`ui-icon ${className}`} style={{width:size,height:size,maskImage:`url("${src}")`,WebkitMaskImage:`url("${src}")`}}/>;
}
