import { notionSource } from '../configuration/notion-source.js';

const slugify = value => String(value || '')
  .normalize('NFKD')
  .toLowerCase()
  .replace(/[^a-z0-9]+/g, '-')
  .replace(/^-+|-+$/g, '');

export const registryRecords = notionSource.registry;
export const placementRecords = notionSource.placements;
export const specificationRecords = notionSource.specifications;
export const registryById = new Map(registryRecords.map(record => [record.id, record]));
export const registryByName = new Map(registryRecords.map(record => [record.name.toLowerCase(), record]));
export const rootRecord = registryRecords.find(record => record.type === 'Root') || null;
export const pageRecords = registryRecords.filter(record => record.type === 'Page');
export const layoutRecords = registryRecords.filter(record => record.type === 'Layout');

const pageLayoutPlacements = placementRecords.filter(placement =>
  placement.type === 'Uses' &&
  placement.item.some(id => registryById.get(id)?.type === 'Layout') &&
  placement.location.some(id => registryById.get(id)?.type === 'Page')
);

export const layoutsForPage = pageId => pageLayoutPlacements
  .filter(placement => placement.location.includes(pageId))
  .flatMap(placement => placement.item.map(id => registryById.get(id)))
  .filter(Boolean)
  .map(record => layoutDefinitions.find(layout => layout.pageId === record.id))
  .filter(Boolean);

export const defaultLayoutsForPage = pageId => layoutsForPage(pageId);
export const defaultLayoutForPage = pageId => {
  const layouts = layoutsForPage(pageId);
  return layouts.length === 1 ? layouts[0] : null;
};

export const pageDefinitions = pageRecords.map(record => {
  const layouts = layoutsForPage(record.id);
  return {
    ...record,
    pageId: record.id,
    codeName: `page-${slugify(record.name)}`,
    slug: slugify(record.name),
    route: slugify(record.name),
    permissions: [],
    roles: [],
    layouts,
    defaultLayouts: layouts,
    defaultLayout: layouts.length === 1 ? layouts[0] : null
  };
});

export const layoutDefinitions = layoutRecords.map(record => ({
  ...record,
  pageId: record.id,
  codeName: `layout-${slugify(record.name)}`,
  slug: slugify(record.name),
  parentPageIds: pageLayoutPlacements
    .filter(placement => placement.item.includes(record.id))
    .flatMap(placement => placement.location.filter(id => registryById.get(id)?.type === 'Page')),
  permissions: []
}));

export const pageNames = pageDefinitions.map(page => page.route);
export const pagesAndLayouts = [...pageDefinitions, ...layoutDefinitions];
export const rootDestination = placementRecords
  .filter(placement => placement.type === 'Navigates To' && placement.location.includes(rootRecord?.id))
  .flatMap(placement => placement.item.map(id => pageDefinitions.find(page => page.pageId === id)))
  .find(Boolean) || null;

export const publicPageIds = new Set(
  pageDefinitions
    .filter(page => ['Home Page', 'Sign In', 'Sign Up'].includes(page.name))
    .map(page => page.pageId)
);
