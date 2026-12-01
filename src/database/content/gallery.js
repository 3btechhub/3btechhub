import {requireSupabase} from "../client.js";
export const galleryTable="Gallery";
export async function listGallery(){const{data,error}=await requireSupabase().from(galleryTable).select("*").order("created_at",{ascending:false});if(error)throw error;return data;}