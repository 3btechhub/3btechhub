import {pageNames} from '../pages/index.js';

const basePath = typeof document!=='undefined' ? (document.querySelector('meta[name="base-path"]')?.content || '/3btechhub/') : '/3btechhub/';
const slugPattern=/^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const cleanPath=value=>String(value||'').replace(/^\/+|\/+$/g,'');
const notFoundRoute=path=>({page:'error',layout:'not-found',path:path||''});
export function currentRoute() {
  const pathname = String(location.pathname || '');
  if (!pathname.startsWith(basePath)) return notFoundRoute('');
  const path = cleanPath(pathname.slice(basePath.length));
  if (!path) return {page:'home',path:'home'};
  const parts = path.split('/');
  if (parts.some(part=>!part || part==='.' || part==='..' || !slugPattern.test(part))) return notFoundRoute(path);
  if (parts.length===1 && parts[0]==='list') return {page:'home',layout:'list',categorySlug:null,path:'list'};
  if (parts.length===1 && parts[0]==='detail') return notFoundRoute(path);
  if (parts.length===2 && parts[0]==='list') return {page:'home',layout:'list',categorySlug:parts[1],path};
  if (parts.length===2 && parts[0]==='detail') return {page:'home',layout:'detail',itemSlug:parts[1],path};
  if (parts.length===1 && pageNames.includes(parts[0])) return {page:parts[0],path};
  return notFoundRoute(path);
}
export function navigate(path='') {
  const clean = cleanPath(path);
  history.pushState({},'',basePath+clean);
  window.dispatchEvent(new PopStateEvent('popstate'));
}
export function normalizeInternalRoute(path,knownPages=[]){
  const value=cleanPath(path);
  if(!value||value.includes('?')||value.includes('#')||value.includes(String.fromCharCode(92)))return '';
  const parts=value.split('/');
  if(parts.some(part=>!part||part==='.'||part==='..'||!slugPattern.test(part)))return '';
  if(parts.length===1 && parts[0]==='list')return value;
  if(parts.length===2 && parts[0]==='list')return value;
  if(parts.length===2 && parts[0]==='detail')return value;
  const [page,...rest]=parts;
  if(!knownPages.includes(page))return '';
  return rest.length===0&&!['sign-in','sign-up'].includes(page)?page:'';
}
