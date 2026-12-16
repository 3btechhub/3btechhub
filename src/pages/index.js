import { pageRecords, layoutRecords, componentRecords, pagesAndLayouts, rootRecordId } from '../configuration/pages-layouts.js';

// Registry records are the route and interface inventory; Placement assigns the Home layout.
export const layoutsForPage = pageId => layoutRecords.filter(layout => layout.parentPageIds.includes(pageId));
export const defaultLayoutsForPage = pageId => layoutsForPage(pageId).filter(layout => layout.tags.includes('Default'));
export const defaultLayoutForPage = pageId => {
  const defaults = defaultLayoutsForPage(pageId);
  return defaults.length === 1 ? defaults[0] : null;
};

export const pageDefinitions = pageRecords.map(record => {
  const layouts = layoutsForPage(record.pageId);
  const defaultLayouts = layouts.filter(layout => layout.tags.includes('Default'));
  return {
    ...record,
    route: record.slug,
    access: record.permissions.includes('Visitor') ? 'Visitor' : 'Permission',
    roles: [...record.permissions],
    layouts,
    defaultLayouts,
    defaultLayout: defaultLayouts.length === 1 ? defaultLayouts[0] : null
  };
});

export const layoutDefinitions = layoutRecords;
export const componentDefinitions = componentRecords;
export const pageNames = pageDefinitions.map(page => page.route);
export { pagesAndLayouts, rootRecordId };
