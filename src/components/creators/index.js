import {hasPermission} from '../../functions/permission/index.js';
export function canCreate(permissionSet,role,resource){return hasPermission(permissionSet,resource+'.create',role);}
