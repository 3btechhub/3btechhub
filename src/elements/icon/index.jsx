import React from "react";
const aliases={
 "Home":"home","Account":"account","Dashboard":"dashboard","Overview":"dashboard","service":"services","product":"products","technicians":"technician","contacts":"contact","Services":"services","Service":"services","Service Category Editor":"services","Service Category List Viewer":"services",
 "Products":"products","Product":"products","Workshop":"workshop","Workshops":"workshop","Technicians":"technician","Technician":"technician","Contacts":"contact","Contact":"contact",
 "General":"dashboard","Content":"products","Administration":"role","Customization":"customization","Preference":"preference","Settings":"settings","Audits":"audits","Relation":"relation","Media":"media","User":"user","Users":"user","Role":"role","Roles":"role","Permission":"permission","Permissions":"permission",
 "Login":"login","Email":"email","Password":"password","Name":"account","Slug":"edit","Description":"info","Category Name":"services","Category Slug":"edit","Category Description":"info","File Type":"media","File Picker":"upload","Url":"open","Visibility":"role","Source Type":"relation","Source Name":"relation","Target":"relation","Location":"location","Skills":"technician","Contact type":"contact","Reference":"file","All content":"filter","Back to Home":"home","Back to directory":"home","Search by name…":"search","Phone Number":"phone","WhatsApp":"phone","Map":"map","Related information":"relation","Contact information":"contact","Existed List":"list","User Editor":"user","Service Category Editor":"services","Service Category List Viewer":"list","Profile":"profile","Browse content":"products","Region":"region","Language":"language","Theme":"theme",
 "Save":"save","Create":"create","Cancel":"cancel","Delete":"delete","Edit":"edit","Logout":"logout","Search":"search","Call":"call","Open map":"map","Open":"open","Activate":"success","Deactivate":"warning"
};
export function Icon({name,size=18,className=""}){
 const available=new Set(["home","account","dashboard","services","products","workshop","technician","contact","settings","customization","preference","audits","relation","media","user","role","permission","search","save","cancel","delete","edit","create","logout","region","language","theme","login","email","password","location","phone","map","call","open","close","menu","filter","refresh","success","warning","info","list","upload","download","eye","calendar","clock","file","profile"]);
 const key=aliases[name]||(available.has(name)?name:"info");
 const src=(import.meta.env.BASE_URL||"/")+ "assets/icons/"+key+".svg";
 return <span aria-hidden="true" className={`ui-icon ${className}`} style={{width:size,height:size,maskImage:`url("${src}")`,WebkitMaskImage:`url("${src}")`}}/>;
}
