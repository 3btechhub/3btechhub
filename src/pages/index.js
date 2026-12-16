import { pageRecords, layoutRecords, componentRecords, layoutChildRecords, pagesAndLayouts, rootRecordId } from '../configuration/pages-layouts.js';

// Placement links the Home Page to its Landing Page Layout; the Layout's nine Region children form its page sections.
export const componentDefinitions = componentRecords;
export const layoutChildDefinitions = layoutChildRecords;
const componentById = new Map([...componentRecords,...layoutChildRecords].map(record => [record.pageId,record]));
export const layoutDefinitions = layoutRecords.map(layout => ({
  ...layout,
  components: (layout.childIds||[]).map(id => componentById.get(id)).filter(Boolean)
}));
export const layoutsForPage = pageId => layoutDefinitions.filter(layout => layout.parentPageIds.includes(pageId));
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

export const pageNames = pageDefinitions.map(page => page.route);
export { pagesAndLayouts, rootRecordId };
