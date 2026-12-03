import React from "react";

const fallback={
 "/":["hero","card","card","card"],
 "/list":["heading","row","row","row","row"],
 "/detail":["heading","paragraph","paragraph","action"],
 "/login":["heading","field","field","action"],
 "/create-account":["heading","field","field","field","action"],
 "/profile":["heading","avatar","field","field","action"],
 "/dashboard":["heading","metric","metric","metric"]
};
function routeFromLocation(){
 if(typeof window==="undefined")return "/";
 const route=window.location.hash.replace(/^#/,"").split("?")[0];
 return route||"/";
}
export function PageSkeleton({variant="generic",route}){
 const currentRoute=route||routeFromLocation();
 const items=fallback[currentRoute]||fallback["/"];
 return <main className={"page-shell page-skeleton page-skeleton-"+variant+" skeleton-route-"+currentRoute.split("/").filter(Boolean).join("-")} aria-label="Loading page" aria-busy="true">
  {items.map((shape,index)=><div key={index} className={"skeleton-shape skeleton-"+shape}/>)}
 </main>;
}