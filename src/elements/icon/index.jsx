import React from "react";

const aliases={
  "Home":"nav-home","Account":"nav-account","Dashboard":"nav-dashboard-alt","Overview":"dash-overview",
  "Services":"section-services","Service":"record-service","service":"record-service","Products":"section-products","Product":"record-product","product":"record-product",
  "Workshop":"section-workshop","Workshops":"section-workshop","Technicians":"section-technicians","Technician":"record-technician","technicians":"record-technician",
  "Contacts":"section-contacts","Contact":"record-contact","contacts":"record-contact",
  "Region":"nav-region","Language":"nav-language","Theme":"nav-theme",
  "General":"dash-general","Content":"dash-product","Administration":"editor-administration","Customization":"dash-customization","Preference":"dash-preference","Settings":"dash-settings","Audits":"dash-audits","Relation":"dash-relation","Media":"dash-media","User":"dash-user","Users":"dash-user","Role":"dash-role","Roles":"dash-role","Permission":"dash-permission","Permissions":"dash-permission",
  "Login":"login","Email":"email","Password":"password","Name":"account","Slug":"field-slug","Description":"field-description","Category Name":"field-category","Category Slug":"field-category-slug","Category Description":"field-category-description","File Type":"media","File Picker":"upload","Url":"field-url","Visibility":"role","Source Type":"source-type","Source Name":"source-name","Target":"relation-target","Location":"location","Skills":"technician","Contact type":"contact-type","Reference":"file","All content":"filter","Back to Home":"back-home","Back to directory":"home","Search by name…":"search-name","Phone Number":"phone","WhatsApp":"whatsapp","Map":"map","Related information":"related-info","Contact information":"contact-info","Existed List":"list-existing","User Editor":"editor-user","Service Category Editor":"editor-service","Service Category List Viewer":"list-service-category","Profile":"profile","Browse content":"products",
  "Save":"save","Create":"create","Cancel":"cancel","Delete":"delete","Edit":"edit","Logout":"logout","Search":"search","Call":"call","Open map":"action-detail-map","Open":"action-open","Activate":"success","Deactivate":"warning"
};
const available=new Set([
  "home","account","dashboard","services","products","workshop","technician","contact","settings","customization","preference","audits","relation","media","user","role","permission","search","save","cancel","delete","edit","create","logout","region","language","theme","login","email","password","location","phone","map","call","open","close","menu","filter","refresh","success","warning","info","list","upload","download","eye","calendar","clock","file","profile",
  "section-services","section-products","section-workshop","section-technicians","section-contacts",
  "record-service","record-product","record-workshop","record-technician","record-contact",
  "nav-home","nav-account","nav-dashboard","nav-dashboard-alt","nav-region","nav-language","nav-theme","nav-open","nav-close","nav-services","nav-products","nav-technicians","nav-workshop",
  "dash-overview","dash-customization","dash-preference","dash-settings","dash-audits","dash-relation","dash-service","dash-product","dash-workshop","dash-technician","dash-contact","dash-media","dash-user","dash-role","dash-permission",
  "metric-service","metric-product","metric-workshop","metric-technician","metric-contact","metric-media","metric-users","metric-roles","metric-permissions","metric-relations",
  "detail-service","detail-product","detail-workshop","detail-technician","detail-contact","related-service","related-product","related-workshop","related-technician","action-detail-map","action-detail-call","action-detail-whatsapp",
  "back-home",
  "dash-general",
  "editor-service",
  "field-category",
  "editor-user",
  "field-slug",
  "field-category-slug",
  "field-description",
  "field-category-description",
  "editor-administration",
  "field-url",
  "action-open",
  "source-type",
  "source-name",
  "relation-target",
  "related-info",
  "contact-type",
  "contact-info",
  "search-name",
  "whatsapp",
  "list-existing",
  "list-service-category",
  "list-service","list-product","list-workshop","list-technician","list-contact"
]);
export function Icon({name,size=18,className=""}){
 const key=aliases[name]||(available.has(name)?name:null);
 if(!key){if(import.meta.env.DEV)console.error(`[3B TECH HUB] Missing icon mapping: ${String(name)}`);return null;}
 const src=(import.meta.env.BASE_URL||"/")+"assets/icons/"+key+".svg";
 return <span aria-hidden="true" className={`ui-icon ${className}`} style={{width:size,height:size,maskImage:`url("${src}")`,WebkitMaskImage:`url("${src}")`}}/>;
}
