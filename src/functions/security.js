import { pageDefinitions, publicPageIds } from '../pages/index.js';

const publicPages = pageDefinitions.filter(page => publicPageIds.has(page.pageId)).map(page => page.route);
const allPages = pageDefinitions.map(page => page.route);
const adminPages = pageDefinitions.filter(page => ['Media', 'Notification Page'].includes(page.name)).map(page => page.route);

export const pageAccess = {
  visitor: [...publicPages],
  member: [],
  admin: [...adminPages],
  owner: [...allPages]
};

export function canOpenPage(role, page, permissionSet = new Set()) {
  if (['not-found', 'access-denied'].includes(page)) return true;
  if (publicPages.includes(page)) return true;
  const normalizedRole = String(role || 'Visitor');
  if (normalizedRole === 'Owner') return allPages.includes(page);
  if (normalizedRole === 'Admin') return adminPages.includes(page);
  if (normalizedRole === 'Visitor') return publicPages.includes(page);
  // No per-page grants exist in Registry/Placement/Specification. Deny by default.
  return false;
}

export function can(permission, role, permissions = new Set()) {
  return String(role || '').toLowerCase() === 'owner' || permissions.has(permission);
}

export function resolvePageAccess(authenticated, page, role, permissionSet = new Set()) {
  if (['not-found', 'access-denied'].includes(page)) return { page, redirect: null };
  if (!authenticated && !publicPages.includes(page)) return { page: 'sign-in', redirect: 'sign-in' };
  if (!canOpenPage(role, page, permissionSet)) return { page: 'access-denied', redirect: 'access-denied' };
  return { page, redirect: null };
}

export function resolveTargetAccess(authenticated, page, layout, role, permissionSet = new Set()) {
  return resolvePageAccess(authenticated, page, role, permissionSet);
}
