import {requireSupabase} from "../client.js";
export const serviceTable="Service Category";
export async function listService(){const{data,error}=await requireSupabase().from(serviceTable).select("*").order("name");if(error)throw error;return data;}
export async function createService(record){const{data,error}=await requireSupabase().from(serviceTable).insert(record).select().single();if(error)throw error;return data;}
export async function updateService(id,record){const{data,error}=await requireSupabase().from(serviceTable).update(record).eq("id",id).select().single();if(error)throw error;return data;}
export async function deleteService(id){const{error}=await requireSupabase().from(serviceTable).delete().eq("id",id);if(error)throw error;}