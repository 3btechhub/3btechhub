import {requireSupabase} from "../client.js";
export const iconTable="Icon";
export async function listIcon(){const{data,error}=await requireSupabase().from(iconTable).select("*").order("name");if(error)throw error;return data;}