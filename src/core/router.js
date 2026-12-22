export function createRouter({pageLayout,layoutPermissions,getCurrentRole}) {
 const pageById=new Map(pageLayout.map(record=>[record.page,record]));
 const routeFor=identity=>identity==="root-shell-entry"?"/":"/"+identity.replace(/-page$/,"");
 const pageByRoute=new Map(pageLayout.map(record=>[routeFor(record.page),record]));
 const pageLabel=identity=>{
  if(identity==="root-shell-entry") return "Root";
  if(identity==="settings-page") return "Setting";
  return identity.replace(/-page$/,"").split("-").map(part=>part.charAt(0).toUpperCase()+part.slice(1)).join(" ");
 };
 const layoutLabel=identity=>identity.replace(/-layout$/,"").split("-").map(part=>part.charAt(0).toUpperCase()+part.slice(1)).join(" ");
 const getLocation=()=>{const raw=location.hash.replace(/^#/,"")||"/";const [path,query=""]=raw.split("?");return{path:decodeURIComponent(path||"/"),params:new URLSearchParams(query)};};
 const canAccessLayout=layout=>(layoutPermissions[layout]||[]).includes(getCurrentRole());
 const getActivePageAndLayout=()=>{const state=getLocation();const page=pageByRoute.get(state.path)||pageById.get("root-shell-entry");const requested=state.params.get("layout");const layout=requested&&page.children.includes(requested)&&canAccessLayout(requested)?requested:canAccessLayout(page.default)?page.default:page.children.find(canAccessLayout)||"sign-in-layout";return{page,layout};};
 const pageHref=pageId=>pageById.has(pageId)?"#"+routeFor(pageId):"#/";
 const layoutHref=(pageId,layoutId)=>{const page=pageById.get(pageId);if(!page||!page.children.includes(layoutId))return pageHref(pageId);return "#"+routeFor(pageId)+"?layout="+encodeURIComponent(layoutId);};
 return {pageById,pageByRoute,routeFor,pageLabel,layoutLabel,getLocation,canAccessLayout,getActivePageAndLayout,pageHref,layoutHref};
}
