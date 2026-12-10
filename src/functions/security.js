export const pageAccess = {
  visitor:['home','list','detail','sign-in','sign-up'],
  member:['home','list','detail','sign-in','sign-up','profile'],
  admin:['home','list','detail','sign-in','sign-up','profile','content'],
  owner:['home','list','detail','sign-in','sign-up','profile','dashboard','content','administration','customization','preference','setting','activities-logs']
};
export function canOpenPage(role,page) {
  const key = String(role || 'Visitor').toLowerCase();
  if (page==='not-found' || page==='permission-denied') return true;
  return (pageAccess[key] || pageAccess.visitor).includes(page);
}
export function can(permission,role,permissions) {
  return String(role).toLowerCase()==='owner' || permissions.has(permission);
}
