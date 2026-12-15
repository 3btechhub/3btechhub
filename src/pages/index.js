import { pageRecords, pagesAndLayouts } from '../configuration/pages-layouts.js';

// Runtime route metadata is derived from the Notion Page records. Layout records
// remain distinct and retain their parent relationship in pagesAndLayouts.
export const pageDefinitions = pageRecords.map(record => ({
  route: record.slug,
  access: record.permissions.includes('Visitor') ? 'Visitor' : 'Permission',
  roles: [...record.permissions],
  codeName: record.codeName,
  name: record.name,
  components: []
}));

// Sign In and Sign Up are Account layouts with internal route adapters, not
// additional Page records in the Notion database.
export const pageNames = [...pageDefinitions.map(page => page.route), 'sign-in', 'sign-up'];
export { pagesAndLayouts };
