import {getSignedMediaUrl} from "../../services/storage.js";

export async function attachContentIcons(items,client,regionSlug){
 const rows=(items||[]).filter(Boolean);
 const moduleTypes={service:"Service Category",product:"Product",workshop:"Workshop",technician:"Technician"};
 const relations=[];
 for(const [entityType,moduleName] of Object.entries(moduleTypes)){
  const ids=rows.filter(item=>item.entity_type===entityType).map(item=>item.id).filter(Boolean);
  if(!ids.length)continue;
  const {data,error}=await client.from("Relation").select("source_id,target_id")
   .eq("source_module",moduleName).eq("target_module","Icon").eq("relation_type","Icon").in("source_id",ids);
  if(error){console.warn("[3B TECH HUB] Icon relations could not be loaded.",error);continue;}
  relations.push(...(data||[]));
 }
 const iconIds=[...new Set(relations.map(item=>item.target_id).filter(Boolean))];
 if(!iconIds.length)return rows.map(item=>({...item,icon_url:""}));
 const {data,error}=await client.from("Icon").select("id,file_path,url").in("id",iconIds);
 if(error){console.warn("[3B TECH HUB] Icon metadata could not be loaded.",error);return rows.map(item=>({...item,icon_url:""}));}
 const urls=await Promise.all((data||[]).map(async item=>{try{return[item.id,await getSignedMediaUrl(item.url||item.file_path,3600,regionSlug)];}catch{return[item.id,""];}}));
 const iconUrlById=new Map(urls),iconBySource=new Map(relations.map(item=>[item.source_id,iconUrlById.get(item.target_id)||""]));
 return rows.map(item=>({...item,icon_url:iconBySource.get(item.id)||""}));
}
