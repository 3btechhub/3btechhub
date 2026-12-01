import {requireSupabase} from "../client.js";
export const regionTable="Region";
export async function listRegion(){const{data,error}=await requireSupabase().from(regionTable).select("*").order("name");if(error)throw error;return data;}
export async function createRegion(record){const{data,error}=await requireSupabase().from(regionTable).insert(record).select().single();if(error)throw error;return data;}
export async function updateRegion(id,record){const{data,error}=await requireSupabase().from(regionTable).update(record).eq("id",id).select().single();if(error)throw error;return data;}
export async function deleteRegion(id){const{error}=await requireSupabase().from(regionTable).delete().eq("id",id);if(error)throw error;}