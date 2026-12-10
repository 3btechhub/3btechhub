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
export function canOpenPage(role,page,permissionSet=new Set()){
  if(page==='not-found'||page==='permission-denied')return true;
  const key=String(role||'Visitor').toLowerCase();
  if(page==='activities-logs')return key==='owner'||permissionSet?.has('activity.read')===true;
  return (pageAccess[key]||pageAccess.visitor).includes(page);
}
export function can(permission,role,permissions){
  return String(role).toLowerCase()==='owner'||permissions.has(permission);
}
