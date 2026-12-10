const basePath = typeof document!=='undefined' ? (document.querySelector('meta[name="base-path"]')?.content || '/3btechhub/') : '/3btechhub/';
export function currentRoute() {
  let path = location.pathname;
  if (path.startsWith(basePath)) path = path.slice(basePath.length);
  path = path.replace(/^\\/+|\\/+$/g,'');
  const parts = path.split('/').filter(Boolean);
  if (!parts.length) return {page:'home'};
  if (parts[0]==='list') return {page:'list',slug:parts[1] || null};
  if (parts[0]==='detail') return {page:'detail',slug:parts[1] || null};
  return {page:parts[0]};
}
export function navigate(path='') {
  const clean = String(path).replace(/^\\/+|\\/+$/g,'');
  history.pushState({},'',basePath+clean);
  window.dispatchEvent(new PopStateEvent('popstate'));
}
export function normalizeInternalRoute(path,knownPages=[]){
  const value=String(path||'').replace(/^\\/+|\\/+$/g,'');
  if(!value||value.includes('?')||value.includes('#')||value.includes(String.fromCharCode(92)))return '';
  const parts=value.split('/');
  if(parts.some(part=>!part||part==='.'||part==='..'))return '';
  const [page,...rest]=parts;
  if(!knownPages.includes(page))return '';
  if(page==='list'||page==='detail'){
    if(rest.length===0)return page;
    if(rest.length===1&&/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(rest[0]))return page+'/'+rest[0];
    return '';
  }
  return rest.length===0&&!['sign-in','sign-up'].includes(page)?page:'';
}
