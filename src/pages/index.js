import { pageRecords, layoutRecords, pagesAndLayouts } from '../configuration/pages-layouts.js';

// Routes come only from Notion Page records. Layouts are nested under their Parent pages.
export const pageDefinitions = pageRecords.map(record => ({
  pageId: record.pageId,
  route: record.slug,
  access: record.permissions.includes('Visitor') ? 'Visitor' : 'Permission',
  roles: [...record.permissions],
  codeName: record.codeName,
  name: record.name,
  purpose: record.purpose,
  parentPageIds: [...record.parentPageIds],
  layouts: layoutRecords.filter(layout => layout.parentPageIds.includes(record.pageId))
}));

export const layoutDefinitions = layoutRecords;
export const layoutsForPage = pageId => layoutRecords.filter(layout => layout.parentPageIds.includes(pageId));
export const pageNames = [...pageDefinitions.map(page => page.route), 'sign-in', 'sign-up'];
export { pagesAndLayouts };
