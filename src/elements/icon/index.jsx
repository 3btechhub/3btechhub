import React from "react";
const aliases={
 "Home":"home","Account":"account","Dashboard":"dashboard","Services":"services","Service":"services","Service Category Editor":"services","Service Category List Viewer":"services",
 "Products":"products","Product":"products","Workshop":"workshop","Workshops":"workshop","Technicians":"technician","Technician":"technician","Contacts":"contact","Contact":"contact",
 "General":"dashboard","Content":"products","Administration":"role","Customization":"customization","Preference":"preference","Settings":"settings","Audits":"audits","Relation":"relation","Media":"media","User":"user","Users":"user","Role":"role","Roles":"role","Permission":"permission","Permissions":"permission",
 "Login":"login","Email":"email","Password":"password","Name":"account","Slug":"edit","Description":"info","Region":"region","Language":"language","Theme":"theme",
 "Save":"save","Create":"create","Cancel":"cancel","Delete":"delete","Edit":"edit","Logout":"logout","Search":"search","Call":"call","Open map":"map","Open":"open","Activate":"success","Deactivate":"warning"
};
export function Icon({name,size=18,className=""}){
 const key=aliases[name]||name||"info";
 const src=(import.meta.env.BASE_URL||"/")+ "assets/icons/"+key+".svg";
 return <span aria-hidden="true" className={`ui-icon ${className}`} style={{width:size,height:size,maskImage:`url("${src}")`,WebkitMaskImage:`url("${src}")`}}/>;
}
