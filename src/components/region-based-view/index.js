export async function filterByRegion(moduleName,records,regionSlug,client){
 const rows=records||[];
 if(regionSlug==="global"||!rows.length)return rows;
 const ids=rows.map(item=>item.id).filter(Boolean);
 if(!ids.length)return rows;
 const {data:relations,error}=await client.from("Relation").select("source_id,target_id")
  .eq("source_module",moduleName).eq("target_module","Region").eq("relation_type","Region").in("source_id",ids);
 if(error)throw error;
 if(!relations?.length)return rows;
 const {data:region,error:regionError}=await client.from("Region").select("id").eq("slug",regionSlug).maybeSingle();
 if(regionError)throw regionError;
 const {data:globalRegion,error:globalError}=await client.from("Region").select("id").eq("slug","global").maybeSingle();
 if(globalError)throw globalError;
 const assigned=new Set(relations.map(item=>item.source_id));
 const visible=new Set(relations.filter(item=>item.target_id===region?.id||item.target_id===globalRegion?.id).map(item=>item.source_id));
 return rows.filter(item=>!assigned.has(item.id)||visible.has(item.id));
}
