import {requireSupabase} from "../client.js";
export const themeTable="Theme";
export async function listTheme(){const{data,error}=await requireSupabase().from(themeTable).select("*").order("name");if(error)throw error;return data;}
export async function updateTheme(id,record){const{data,error}=await requireSupabase().from(themeTable).update(record).eq("id",id).select().single();if(error)throw error;return data;}