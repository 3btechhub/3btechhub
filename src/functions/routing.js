import { pageDefinitions, pageNames } from '../pages/index.js';

const basePath = typeof document !== 'undefined'
  ? (document.querySelector('meta[name="base-path"]')?.content || '/3btechhub/')
  : '/3btechhub/';
const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const cleanPath = value => String(value || '').replace(/^\/+|\/+$/g, '');
const notFoundRoute = path => ({ page: 'not-found', path: path || '' });
const landingPage = pageDefinitions.find(page => page.slug === 'home');
const detailPages = new Set(['service-detail','product-detail','workshop-detail','technician-detail','gallery-detail']);

export function resolveRoutePath(inputPath = '') {
  const path = cleanPath(inputPath);
  if (!path) return landingPage ? { page: landingPage.slug, path: '' } : notFoundRoute('');
  if (path === 'permission-denied') return { page: 'permission-denied', path };
  if (path === 'not-found') return { page: 'not-found', path };
  const parts = path.split('/');
  if (parts.some(part => !part || part === '.' || part === '..' || !slugPattern.test(part))) return notFoundRoute(path);
  if (parts.length === 2 && detailPages.has(parts[0])) return { page: parts[0], slug: parts[1], path };
  if (parts.length !== 1) return notFoundRoute(path);
  const page = pageDefinitions.find(item => item.slug === path);
  return page ? { page: page.slug, path } : notFoundRoute(path);
}

export function currentRoute() {
  const pathname = String(location.pathname || '');
  if (!pathname.startsWith(basePath)) return notFoundRoute('');
  return resolveRoutePath(pathname.slice(basePath.length));
}

export function navigate(path = '') {
  const clean = cleanPath(path);
  history.replaceState({ ...(history.state || {}), __3bScrollY: window.scrollY || 0 }, '', location.href);
  history.pushState({ __3bScrollY: 0 }, '', basePath + clean);
  window.dispatchEvent(new PopStateEvent('popstate', { state: history.state }));
}

export function normalizeInternalRoute(path, knownPages = pageNames) {
  const value = cleanPath(path);
  if (!value || value.includes('?') || value.includes('#') || value.includes(String.fromCharCode(92))) return '';
  const route = resolveRoutePath(value);
  if (['not-found', 'permission-denied'].includes(route.page)) return '';
  if (!knownPages.includes(route.page)) return '';
  return route.path === value ? value : '';
}
