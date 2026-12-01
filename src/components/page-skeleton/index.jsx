import React,{useEffect,useLayoutEffect,useState} from "react";
import {supabase} from "../../database/client.js";

const fallback={
  "/home/overview":["hero","card","card","card"],
  "/home/list":["heading","row","row","row","row"],
  "/home/detail":["heading","paragraph","paragraph","action"],
  "/account/login":["heading","field","field","action"],
  "/account/profile":["heading","avatar","field","field","action"],
  "/dashboard/overview":["heading","nav","metric","metric","metric"],
  "/dashboard/general/audit":["heading","row","row","row"],
  "/dashboard/general/media":["heading","field","field","field","selector","upload","visibility","action","list"],
  "/dashboard/general/photo":["heading","field","field","field","upload","visibility","action","list"],
  "/dashboard/general/video":["heading","field","field","field","upload","visibility","action","list"],
  "/dashboard/general/gallery":["heading","field","field","field","selector","upload","visibility","action","list"],
  "/dashboard/general/icon":["heading","field","field","field","selector","upload","visibility","action","list"],
  "/dashboard/general/region":["heading","field","field","action","list"],
  "/dashboard/general/language":["heading","field","field","action","list"],
  "/dashboard/general/theme":["heading","field","field","action","list"],
  "/dashboard/general/setting":["heading","field","field","action","list"],
  "/dashboard/content/service":["heading","field","field","field","visibility","action","list"],
  "/dashboard/content/product":["heading","field","field","field","visibility","action","list"],
  "/dashboard/content/product-category":["heading","field","field","action","list"],
  "/dashboard/content/workshop":["heading","field","field","field","field","field","visibility","action","list"],
  "/dashboard/content/technician":["heading","field","field","field","field","field","field","field","visibility","action","list"],
  "/dashboard/content/gallery":["heading","field","field","field","selector","upload","visibility","action","list"],
  "/dashboard/content/contact":["heading","field","field","field","action","list"],
  "/dashboard/administration/user":["heading","field","field","field","selector","action","list"],
  "/dashboard/administration/role":["heading","field","permissions","action","list"],
  "/dashboard/administration/permission":["heading","field","selector","action","list"]
};
const typeMap={"list-row":"row","paragraph":"paragraph","avatar":"avatar","metric":"metric","selector":"selector","visibility":"visibility","upload":"upload","permissions":"permissions"};
let cachedTemplates=null,pending=null;
function loadTemplates(){
 if(cachedTemplates)return Promise.resolve(cachedTemplates);
 if(!pending&&supabase)pending=supabase.rpc("get_skeleton_templates").then(({data,error})=>{
   if(error)throw error;
   cachedTemplates=Object.fromEntries((data||[]).map(item=>[item.route,(item.template?.blocks||[]).map(block=>typeMap[block.type]||block.type)]));
   return cachedTemplates;
 }).catch(()=>({}));
 return pending||Promise.resolve({});
}
function routeFromLocation(){
 if(typeof window==="undefined")return "/home/overview";
 const route=window.location.hash.replace(/^#/, "").split("?")[0];
 return route||"/home/overview";
}
export function PageSkeleton({variant="generic",route}) {
 const [templates,setTemplates]=useState(cachedTemplates||{});
 const currentRoute=route||routeFromLocation();
 useEffect(()=>{let active=true;loadTemplates().then(value=>{if(active)setTemplates(value);});return()=>{active=false;};},[]);
 const items=templates[currentRoute]||fallback[currentRoute]||(
   variant==="home-overview"?fallback["/home/overview"]:
   variant==="home-list"?fallback["/home/list"]:
   variant==="home-detail"?fallback["/home/detail"]:
   variant==="login"?fallback["/account/login"]:
   variant==="profile"?fallback["/account/profile"]:
   variant==="dashboard"?fallback["/dashboard/overview"]:
   ["heading","field","field","field","action","list"]
 );
 return <main className={"page-shell page-skeleton page-skeleton-"+variant+" skeleton-route-"+currentRoute.split("/").filter(Boolean).join("-")} aria-label="Loading page" aria-busy="true">
  {items.map((shape,index)=><div key={index} className={"skeleton-shape skeleton-"+shape}/>)}
 </main>;
}
