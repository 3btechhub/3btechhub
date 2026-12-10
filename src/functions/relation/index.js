export function moduleContentRelation(moduleId,contentId,createdBy){
  return {source_module_id:moduleId,target_content_id:contentId,created_by:createdBy};
}
export function contentRelation(sourceContentId,targetContentId,createdBy){
  return {source_content_id:sourceContentId,target_content_id:targetContentId,created_by:createdBy};
}
