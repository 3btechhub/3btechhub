import {requireSupabase} from "../client.js";
export const languageTable="Language";
export async function listLanguage(){const{data,error}=await requireSupabase().from(languageTable).select("*").order("name");if(error)throw error;return data;}
export async function createLanguage(record){const{data,error}=await requireSupabase().from(languageTable).insert(record).select().single();if(error)throw error;return data;}
export async function updateLanguage(id,record){const{data,error}=await requireSupabase().from(languageTable).update(record).eq("id",id).select().single();if(error)throw error;return data;}
export async function deleteLanguage(id){const{error}=await requireSupabase().from(languageTable).delete().eq("id",id);if(error)throw error;}