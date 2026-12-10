export function normalizeVisibility(regions=[],roles=[]){
  return {
    allowed_regions:[...new Set(['GLOBAL',...regions])],
    allowed_roles:[...new Set(['Owner',...roles])]
  };
}
