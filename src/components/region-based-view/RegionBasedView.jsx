import React from "react";

// Content records are filtered by the Region relation in the Supabase view.
// This component controls whether a region-visible section is rendered.
export function RegionBasedView({visible=true,children,fallback=null}){
 return visible ? children : fallback;
}
