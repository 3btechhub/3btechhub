import { pageDefinitions, pageNames, rootDestination } from '../pages/index.js';

const basePath = typeof document !== 'undefined'
  ? (document.querySelector('meta[name="base-path"]')?.content || '/3btechhub/')
  : '/3btechhub/';
const cleanPath = value => String(value || '').replace(/^\\/+|\\/+$/g, '');
const notFoundRoute = path => ({ page: 'not-found', path: path || '' });

export function resolveRoutePath(inputPath = '') {
  const path = cleanPath(inputPath);
  const homeEntryRoute = pageDefinitions.find(item => item.name === 'Home')?.route;
  if (!path) return rootDestination
    ? { page: rootDestination.route, path: '' }
    : notFoundRoute('');
  if (path === homeEntryRoute && rootDestination) return { page: rootDestination.route, path };
  const page = pageDefinitions.find(item => item.route === path);
  return page ? { page: page.route, path } : notFoundRoute(path);
}

export function currentRoute() {
  const pathname = String(location.pathname || '');
  if (!pathname.startsWith(basePath)) return notFoundRoute('');
  return resolveRoutePath(pathname.slice(basePath.length));
}

export function navigate(path = '') {
  const clean = cleanPath(path);
  history.pushState({}, '', basePath + clean);
  window.dispatchEvent(new PopStateEvent('popstate'));
}

export function normalizeInternalRoute(path, knownPages = pageNames) {
  const value = cleanPath(path);
  if (!value || value.includes('?') || value.includes('#') || value.includes(String.fromCharCode(92))) return '';
  const route = resolveRoutePath(value);
  if (route.page === 'not-found') return '';
  if (!knownPages.includes(route.page)) return '';
  return route.path === value ? value : '';
}
