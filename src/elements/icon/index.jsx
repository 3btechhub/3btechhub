import React from "react";

const aliases={
  "Buy & Sell":"buy-and-sell","Battery":"battery","Charger":"battery","Cable":"cable","Remote":"remote-control","Buy and Sell":"buy-and-sell","Setup & Installation":"setup-installation","Setup and Installation":"setup-installation","Repair & Maintenance":"repair-maintenance","Repair and Maintenance":"repair-maintenance",
  "Television":"television","TV":"television","Phone":"smartphone","Smartphone":"smartphone","Mobile Phone":"smartphone","Satellite Dish":"satellite-dish","Computer":"computer","Desktop Computer":"computer","Laptop":"laptop","Air Conditioner":"air-conditioner","AC":"air-conditioner","Tools":"tools","Printer":"printer","Camera":"camera","Headphones":"headphones","Game Console":"game-console","Router":"router","Washing Machine":"washing-machine","Microwave":"microwave","Fan":"fan","Light":"lightbulb","Speaker":"speaker",
  "Home":"nav-home","Account":"nav-account","Dashboard":"nav-dashboard-alt","Overview":"dash-overview",
  "What We Do":"section-what-we-do","Related Products":"section-related-products","Our Services":"section-our-services","Our Products":"section-our-products",
  "what-we-do-navigation":"what-we-do-navigation","related-products-navigation":"related-products-navigation","metric-what-we-do":"metric-what-we-do","metric-related-products":"metric-related-products",
  "Workshops":"section-workshop","Technicians":"section-technicians","Contacts":"section-contacts","Gallery":"section-gallery","Photos":"dash-photos","Videos":"dash-videos","Icons":"dash-icons",
  "Region":"field-region","Language":"card-language","Theme":"nav-theme",
  "General":"dash-general","Content":"dash-content","Administration":"editor-administration","Homepage Sections":"settings-list-viewer","Website Features":"dash-settings","What We Do":"section-what-we-do","Related Products":"section-related-products","Our Services":"section-our-services","Our Products":"section-our-products",
  "What We Do Editor":"what-we-do-editor","What We Do List Viewer":"what-we-do-list-viewer","Related Products Editor":"related-products-editor","Related Products List Viewer":"related-products-list-viewer","Our Services Editor":"our-services-editor","Our Services List Viewer":"our-services-list-viewer","Our Products Editor":"our-products-editor","Our Products List Viewer":"our-products-list-viewer",
  "Workshops Editor":"workshop-editor","Workshops List Viewer":"workshop-list-viewer","Technicians Editor":"technician-editor","Technicians List Viewer":"technician-list-viewer","Contacts Editor":"contact-editor","Contacts List Viewer":"contact-list-viewer","Customization":"dash-customization","Preference":"dash-preference","Settings":"dash-settings","Audits":"dash-audits","Relation":"dash-relation","Media":"dash-media","User":"dash-user","Users":"dash-user","Role":"field-role","Roles":"dash-role","Permission":"dash-permission","Permissions":"dash-permission",
  "Login":"login","Email":"email","Password":"password","Name":"field-name","Slug":"field-slug","Description":"field-description","Category Name":"field-category","Category Slug":"field-category-slug","Category Description":"field-category-description","File Type":"field-file-type","File Picker":"upload","Url":"field-url","Visibility":"role","Source Type":"source-type","Source Name":"source-name","Target":"relation-target","Location":"location","Skills":"technician","Contact type":"contact-type","Reference":"file","All content":"filter","Back to Home":"back-home","Back to directory":"home","Search by name…":"search-name","Phone Number":"field-phone","WhatsApp":"whatsapp","Map":"map","Contact information":"contact-info","Existed List":"list-existing","User Editor":"editor-user","Profile":"profile","Browse content":"content-browser",
  "Save":"save","Create":"create","Cancel":"cancel","Delete":"delete","Edit":"edit","Logout":"logout","Search":"search","Call":"call","Open map":"action-detail-map","Open":"action-open","Activate":"success","Deactivate":"warning",
  "Audit History":"audit-history",
  "Media Editor":"media-editor",
  "Settings Editor":"settings-editor",
  "Relation Manager":"relation-editor",
  "Relation Editor":"relation-editor",
  "Preference Editor":"preference-editor",
  "Role Editor":"role-editor",
  "Customization Editor":"customization-editor",
  "Permission Editor":"permission-editor",
  "Role × Resource × Action Matrix":"permission-matrix",
  "Type":"field-type",
  "Value":"field-value",
  "Value (JSON)":"field-json",
  "Action":"field-action",
  "Skill":"field-skill",
  "Icon":"field-icon",
  "Existing Icon":"field-icon-library","Existing Roles":"role-list-viewer","Existing Users":"user-list-viewer",
  "Region List":"list-existing","Language List":"list-existing","Theme List":"list-existing",
};
const available=new Set([
  "buy-and-sell","item-buy","item-sell","item-repair","item-install","item-television-repair","item-phone-repair","item-satellite-dish-repair","item-satellite-dish-installation","item-coaxial-cable","item-display-protector","item-earphone","item-hdmi-cable","item-phone-battery","item-phone-charger","item-phone-cover","item-phone-display","item-receiver-charger","item-receiver-remote","item-remote-battery","item-satellite-lnb","item-satellite-receiver","item-tv-led","item-tv-remote","item-tv-stand","item-tv-wall-mount","item-all-servicing-center","item-aynul-tv-servicing-center","item-faruk-phone-servicing-center","item-aynul-haque","item-omor-faruk","item-roni-mia","item-all-center-phone","item-all-center-map","item-aynul-center-phone","item-aynul-center-map","item-faruk-center-phone","item-faruk-center-map","item-related-phone","item-related-satellite-dish","item-related-television", "battery","cable","remote-control","setup-installation","repair-maintenance","television","smartphone","satellite-dish","computer","laptop","air-conditioner","tools","printer","camera","headphones","game-console","router","washing-machine","microwave","fan","lightbulb","speaker",
  "home","account","dashboard","services","products","workshop","technician","contact","settings","customization","preference","audits","relation","media","user","role","permission","search","save","cancel","delete","edit","create","logout","region","language","theme","login","email","password","location","phone","map","call","open","close","menu","filter","refresh","success","warning","info","list","upload","download","eye","calendar","clock","file","profile",
  "section-services","section-products","section-workshop","section-technicians","section-contacts","section-gallery",
  "record-service","record-product","record-workshop","record-technician","record-contact",
  "nav-home","nav-account","nav-dashboard","nav-dashboard-alt","nav-region","nav-language","nav-theme","nav-open","nav-close","nav-services","nav-products","nav-technicians","nav-workshop","nav-gallery","nav-contacts",
  "dash-overview","dash-customization","dash-preference","dash-settings","dash-audits","dash-relation","dash-service","dash-product","dash-workshop","dash-technician","dash-contact","dash-media","dash-photos","dash-videos","dash-icons","dash-user","dash-role","dash-permission",
  "metric-service","metric-product","metric-workshop","metric-technician","metric-contact","metric-media","metric-photos","metric-videos","metric-icons","metric-users","metric-roles","metric-permissions","metric-relations",
  "detail-service","detail-product","detail-workshop","detail-technician","detail-contact","related-service","related-product","related-workshop","related-technician","action-detail-map","action-detail-call","action-detail-whatsapp",
  "back-home",
  "dash-general",
  "what-we-do-editor","what-we-do-list-viewer","related-products-editor","related-products-list-viewer","our-services-editor","our-services-list-viewer","our-products-editor","our-products-list-viewer","what-we-do-navigation","related-products-navigation","metric-what-we-do","metric-related-products","dash-content","content-browser","section-what-we-do","section-related-products","section-our-services","section-our-products",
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
  "audit-history",
  "media-editor",
  "contact-editor",
  "contact-list-viewer",
  "product-editor",
  "product-list-viewer",
  "settings-editor",
  "relation-editor",
  "workshop-editor",
  "workshop-list-viewer",
  "preference-editor",
  "technician-editor",
  "technician-list-viewer",
  "role-editor",
  "customization-editor",
  "permission-editor",
  "permission-matrix",
  "field-type",
  "field-value",
  "field-json",
  "field-action",
  "field-skill",
  "media-list-viewer",
  "settings-list-viewer",
  "relation-list-viewer",
  "role-list-viewer",
  "user-list-viewer",
  "customization-list-viewer",
  "permission-list-viewer",
  "list-service","list-product","list-workshop","list-technician","list-contact",
  "field-icon",
  "field-icon-library",
]);
const contentIconRules=[
 [/\b(battery|charger|charging)\b/,"battery"],
 [/\b(cable|hdmi|coaxial)\b/,"cable"],
 [/\b(remote|controller)\b/,"remote-control"],
 [/\b(tv|television|led|smart[ -]?tv)\b/,"television"],
 [/\b(phone|mobile|smartphone|handset)\b/,"smartphone"],
 [/\b(display|screen|protector|cover)\b/,"smartphone"],
 [/\b(satellite|dish|antenna|lnb|receiver)\b/,"satellite-dish"],
 [/\b(computer|desktop|pc|cpu|monitor)\b/,"computer"],
 [/\b(laptop|notebook)\b/,"laptop"],
 [/\b(air[ -]?conditioner|aircon|\bac\b)\b/,"air-conditioner"],
 [/\b(printer|printing)\b/,"printer"],
 [/\b(camera|cctv)\b/,"camera"],
 [/\b(headphone|earphone|headset)\b/,"headphones"],
 [/\b(game[ -]?console|playstation|xbox)\b/,"game-console"],
 [/\b(router|wifi|wi[ -]?fi|modem)\b/,"router"],
 [/\b(washing[ -]?machine|washer)\b/,"washing-machine"],
 [/\b(microwave)\b/,"microwave"],
 [/\b(fan|ceiling[ -]?fan)\b/,"fan"],
 [/\b(light|bulb|lighting)\b/,"lightbulb"],
 [/\b(speaker|sound[ -]?box)\b/,"speaker"]
];
const itemIconMap={
 what_we_do:{buy:"item-buy",sell:"item-sell",repair:"item-repair",install:"item-install"},
 our_services:{"television-repair":"item-television-repair","phone-repair":"item-phone-repair","satellite-dish-repair":"item-satellite-dish-repair","satellite-dish-installation":"item-satellite-dish-installation"},
 our_products:{"coaxial-cable":"item-coaxial-cable","display-protector":"item-display-protector",earphone:"item-earphone","hdmi-cable":"item-hdmi-cable","phone-battery":"item-phone-battery","phone-charger":"item-phone-charger","phone-cover":"item-phone-cover","phone-display":"item-phone-display","receiver-charger":"item-receiver-charger","receiver-remote":"item-receiver-remote","remote-battery":"item-remote-battery","satellite-lnb":"item-satellite-lnb","satellite-receiver":"item-satellite-receiver","tv-led":"item-tv-led","tv-remote":"item-tv-remote","tv-stand":"item-tv-stand","tv-wall-mount":"item-tv-wall-mount"},
 workshop:{"all-servicing-center":"item-all-servicing-center","aynul-tv-servicing-center":"item-aynul-tv-servicing-center","faruk-phone-servicing-center":"item-faruk-phone-servicing-center"},
 technician:{"aynul-haque":"item-aynul-haque","omor-faruk":"item-omor-faruk","roni-mia":"item-roni-mia"},
 contact:{"All Servicing Center:Phone Number":"item-all-center-phone","All Servicing Center:Map":"item-all-center-map","Aynul TV Servicing Center:Phone Number":"item-aynul-center-phone","Aynul TV Servicing Center:Map":"item-aynul-center-map","Faruk Phone Servicing Center:Phone Number":"item-faruk-center-phone","Faruk Phone Servicing Center:Map":"item-faruk-center-map"}
};
export function getContentIconName(item={},entityType=""){
 const type=entityType||item.entity_type||"";
 const slug=String(item.slug||"");
 if(itemIconMap[type]?.[slug])return itemIconMap[type][slug];
 if(type==="related_products"){
  const related={phone:"smartphone","satellite-dish":"satellite-dish",television:"television"};
  if(related[slug])return related[slug];
 }
 if(type==="contact"){
  const contactIcon=itemIconMap.contact[String(item.name||"")+":"+String(item.type||"")];
  if(contactIcon)return contactIcon;
 }
 const label=(String(item.name||"")+" "+slug).normalize("NFKD").toLowerCase().replace(/[-_]+/g," ");
 if(type==="what_we_do"){
  if(slug==="buy")return "item-buy";
  if(slug==="sell")return "item-sell";
  if(slug==="repair")return "item-repair";
  if(slug==="install")return "item-install";
 }
 for(const [pattern,icon] of contentIconRules)if(pattern.test(label))return icon;
 if(type==="what_we_do")return "tools";
 if(type==="related_products"||type==="our_products")return "products";
 if(type==="our_services")return "repair-maintenance";
 if(type==="workshop")return "workshop";
 if(type==="technician")return "technician";
 if(type==="contact")return "contact";
 return "content-browser";
}
export function Icon({name,size=18,className=""}){
 const key=aliases[name]||(available.has(name)?name:null);
 if(!key){if(import.meta.env.DEV)console.error(`[3B TECH HUB] Missing icon mapping: ${String(name)}`);return null;}
 const src=(import.meta.env.BASE_URL||"/")+"assets/icons/"+key+".svg";
 return <span aria-hidden="true" className={`ui-icon ${className}`} style={{width:size,height:size,maskImage:`url("${src}")`,WebkitMaskImage:`url("${src}")`}}/>;
}
