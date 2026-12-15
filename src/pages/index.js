import { pageRecords, layoutRecords, pagesAndLayouts } from '../configuration/pages-layouts.js';

// Page records define navigable pages; Layout records define each Page's presentation.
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
export const pageNames = [...pageDefinitions.map(page => page.route), 'sign-in', 'sign-up'];
export { pagesAndLayouts };
