const basePath = typeof document!=='undefined' ? (document.querySelector('meta[name="base-path"]')?.content || '/3btechhub/') : '/3btechhub/';
const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function currentRoute() {
  const pathname = String(location.pathname || '');
  if (!pathname.startsWith(basePath)) return {page:'not-found'};
  const path = pathname.slice(basePath.length).replace(/^\/+|\/+$/g,'');
  if (!path) return {page:'home'};
  const parts = path.split('/');
  if (parts.some(part=>!part || part==='.' || part==='..')) return {page:'not-found'};
  if (parts[0]==='list' || parts[0]==='detail') {
    if (parts.length===1) return parts[0]==='list'?{page:'list',slug:null}:{page:'not-found'};
    if (parts.length===2 && slugPattern.test(parts[1])) return {page:parts[0],slug:parts[1]};
    return {page:'not-found'};
  }
  if (parts.length!==1 || !/^[a-z][a-z0-9-]*$/.test(parts[0])) return {page:'not-found'};
  return {page:parts[0]};
}
export function navigate(path='') {
  const clean = String(path).replace(/^\/+|\/+$/g,'');
  history.pushState({},'',basePath+clean);
  window.dispatchEvent(new PopStateEvent('popstate'));
}
export function normalizeInternalRoute(path,knownPages=[]){
  const value=String(path||'').replace(/^\/+|\/+$/g,'');
  if(!value||value.includes('?')||value.includes('#')||value.includes(String.fromCharCode(92)))return '';
  const parts=value.split('/');
  if(parts.some(part=>!part||part==='.'||part==='..'))return '';
  const [page,...rest]=parts;
  if(!knownPages.includes(page))return '';
  if(page==='list'||page==='detail'){
    if(rest.length===0)return page==='list'?page:'';
    if(rest.length===1&&slugPattern.test(rest[0]))return page+'/'+rest[0];
    return '';
  }
  return rest.length===0&&!['sign-in','sign-up'].includes(page)?page:'';
}
