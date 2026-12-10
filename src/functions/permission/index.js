export function hasPermission(permissionSet,key,role='Visitor'){
  return String(role).toLowerCase()==='owner'||permissionSet?.has(key)===true;
}
