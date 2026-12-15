import {pageDefinitions} from '../pages/index.js';

const publicPages=pageDefinitions.filter(page=>page.roles.includes('Visitor')).map(page=>page.route);
const allPages=pageDefinitions.map(page=>page.route);
const authenticationLayouts=new Set(['sign-in']);

export const pageAccess={
  visitor:[...publicPages],
  member:pageDefinitions.filter(page=>page.roles.includes('Member')).map(page=>page.route),
  admin:pageDefinitions.filter(page=>page.roles.includes('Admin')).map(page=>page.route),
  owner:[...allPages]
};

export function canOpenPage(role,page,permissionSet=new Set()){
  if(['not-found','permission-denied'].includes(page))return true;
  const normalizedRole=String(role||'Visitor');
  if(normalizedRole==='Owner')return allPages.includes(page);
  const definition=pageDefinitions.find(item=>item.route===page);
  return Boolean(definition?.roles.includes(normalizedRole));
}

export function can(permission,role,permissions){
  return String(role).toLowerCase()==='owner'||permissions.has(permission);
}

export function resolvePageAccess(authenticated,page,role,permissionSet=new Set()){
  const publicRoutes=[...publicPages,'not-found','permission-denied'];
  if(!authenticated&&!publicRoutes.includes(page))return {page:'sign-in',redirect:'sign-in'};
  if(!canOpenPage(role,page,permissionSet))return {page:'permission-denied',redirect:'permission-denied'};
  return {page,redirect:null};
}

export function resolveTargetAccess(authenticated,page,layout,role,permissionSet=new Set()){
  const layoutSlug=layout?.slug || '';
  // Sign In and Sign Up are Account layouts and must remain reachable before authentication.
  if(authenticationLayouts.has(layoutSlug)&&layout?.permissions.includes(String(role||'Visitor')))return {page,redirect:null};
  const pageAccess=resolvePageAccess(authenticated,page,role,permissionSet);
  if(pageAccess.redirect)return pageAccess;
  if(layout&&!layout.permissions.includes(String(role||'Visitor'))){
    return {page:'permission-denied',redirect:'permission-denied'};
  }
  return pageAccess;
}
