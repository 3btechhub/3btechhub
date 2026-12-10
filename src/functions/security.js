import {pageDefinitions} from '../pages/index.js';
const publicPages=pageDefinitions.filter(p=>p.access==='Visitor').map(p=>p.route);
const memberPages=pageDefinitions.filter(p=>p.access==='Member').map(p=>p.route);
const adminPages=pageDefinitions.filter(p=>p.access==='Admin').map(p=>p.route);
const ownerPages=pageDefinitions.filter(p=>p.access==='Owner').map(p=>p.route);
export const pageAccess={
  visitor:publicPages,
  member:[...publicPages,...memberPages],
  admin:[...publicPages,...memberPages,...adminPages],
  owner:pageDefinitions.map(p=>p.route)
};
const pageReadPermissions={
  content:['content.read'],
  media:['photo.read','video.read'],
  notification:['notification.read'],
  dashboard:['activity.read'],
  administration:['user.read','role.read','permission.read'],
  customization:['icon.read','style.read'],
  preference:['region.read','language.read','theme.read'],
  setting:['website_info.read'],
  'activities-logs':['activity.read']
};
export function canOpenPage(role,page,permissionSet=new Set()){
  if(page==='not-found'||page==='permission-denied')return true;
  const key=String(role||'Visitor').toLowerCase();
  if(key==='owner')return pageAccess.owner.includes(page);
  if((pageAccess[key]||pageAccess.visitor).includes(page))return true;
  if(key==='visitor')return false;
  const required=pageReadPermissions[page];
  return Boolean(required?.length)&&required.every(permission=>permissionSet?.has(permission)===true);
}
export function can(permission,role,permissions){
  return String(role).toLowerCase()==='owner'||permissions.has(permission);
}

export function resolvePageAccess(authenticated,page,role,permissionSet=new Set()){
  const publicRoutes=['home','list','detail','sign-in','sign-up','not-found'];
  if(!authenticated&&!publicRoutes.includes(page))return {page:'sign-in',redirect:'sign-in'};
  if(!canOpenPage(role,page,permissionSet))return {page:'permission-denied',redirect:'permission-denied'};
  return {page,redirect:null};
}
