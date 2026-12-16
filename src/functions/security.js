import {pageDefinitions} from '../pages/index.js';

const publicPages=pageDefinitions.filter(page=>page.roles.includes('Visitor')).map(page=>page.route);
const allPages=pageDefinitions.map(page=>page.route);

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
  if(['not-found','permission-denied'].includes(page))return {page,redirect:null};
  if(!authenticated&&!publicPages.includes(page))return {page:'sign-in',redirect:'sign-in'};
  if(!canOpenPage(role,page,permissionSet))return {page:'permission-denied',redirect:'permission-denied'};
  return {page,redirect:null};
}

export function resolveTargetAccess(authenticated,page,layout,role,permissionSet=new Set()){
  return resolvePageAccess(authenticated,page,role,permissionSet);
}
