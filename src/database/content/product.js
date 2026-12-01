import {requireSupabase} from "../client.js";
export const productTable="Our Products";
export async function listProduct(){const{data,error}=await requireSupabase().from(productTable).select("*").order("name");if(error)throw error;return data;}
export async function createProduct(record){const{data,error}=await requireSupabase().from(productTable).insert(record).select().single();if(error)throw error;return data;}
export async function updateProduct(id,record){const{data,error}=await requireSupabase().from(productTable).update(record).eq("id",id).select().single();if(error)throw error;return data;}
export async function deleteProduct(id){const{error}=await requireSupabase().from(productTable).delete().eq("id",id);if(error)throw error;}