import { pageDefinitions, layoutDefinitions, pageNames, defaultLayoutForPage } from '../pages/index.js';

const basePath = typeof document !== 'undefined'
  ? (document.querySelector('meta[name="base-path"]')?.content || '/3btechhub/')
  : '/3btechhub/';
const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const cleanPath = value => String(value || '').replace(/^\/+|\/+$/g, '');
const notFoundRoute = path => ({ page: 'not-found', path: path || '' });
const landingPage = pageDefinitions.find(page => page.tags.includes('Landing Page')) || pageDefinitions.find(page => page.slug === 'home');

const layoutKey = layout => layout.codeName.replace(/^layout-/, '');
const routeForPage = (page, path) => {
  const defaultLayout = defaultLayoutForPage(page.pageId);
  return { page: page.slug, ...(defaultLayout ? { layout: layoutKey(defaultLayout) } : {}), path: path || page.slug };
};
const matchPattern = (pattern, parts) => {
  const expected = pattern.split('/');
  if (expected.length !== parts.length) return null;
  const params = {};
  for (let i = 0; i < expected.length; i += 1) {
    const token = expected[i];
    const match = token.match(/^\(([^)]+)\)$/);
    if (match) {
      if (!slugPattern.test(parts[i])) return null;
      params[match[1]] = parts[i];
    } else if (token !== parts[i]) return null;
  }
  return params;
};

export function resolveRoutePath(inputPath = '') {
  const path = cleanPath(inputPath);
  if (!path) return landingPage ? routeForPage(landingPage, landingPage.slug) : notFoundRoute('');
  const parts = path.split('/');
  if (parts.some(part => !part || part === '.' || part === '..' || !slugPattern.test(part))) return notFoundRoute(path);

  // Public system routes are independent of the Notion Page/Layout registry.
  if (path === 'sign-in' || path === 'sign-up') return { page: path, path };
  if (path === 'permission-denied') return { page: 'permission-denied', path };
  if (path === 'not-found') return { page: 'not-found', path };

  // The List layout supports an unfiltered route as well as its category route.
  if (path === 'list' && landingPage) {
    const layout = layoutDefinitions.find(item => item.parentPageIds.includes(landingPage.pageId) && item.slug === 'list/(category-slug)');
    return layout ? { page: landingPage.slug, layout: layoutKey(layout), categorySlug: null, path } : notFoundRoute(path);
  }

  // Resolve each Layout only beneath its registered parent Page. Landing Page
  // layouts keep root-relative routes; all other Layout routes are Page-scoped.
  for (const page of pageDefinitions) {
    const childLayouts = layoutDefinitions.filter(item => item.parentPageIds.includes(page.pageId));
    for (const layout of childLayouts) {
      const candidates = page.pageId === landingPage?.pageId
        ? [layout.slug, page.slug + '/' + layout.slug]
        : [page.slug + '/' + layout.slug];
      for (const candidate of candidates) {
        const params = matchPattern(candidate, parts);
        if (!params) continue;
        const route = { page: page.slug, layout: layoutKey(layout), path };
        if (params['category-slug']) route.categorySlug = params['category-slug'];
        if (params['item-slug']) route.itemSlug = params['item-slug'];
        return route;
      }
    }
  }

  const page = pageDefinitions.find(item => item.slug === path);
  if (page) return routeForPage(page, path);
  return notFoundRoute(path);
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
  if (['not-found', 'permission-denied', 'sign-in', 'sign-up'].includes(route.page)) return '';
  if (!knownPages.includes(route.page)) return '';
  return route.path === value ? value : '';
}
