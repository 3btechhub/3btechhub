import test from 'node:test';
import assert from 'node:assert/strict';
import {pagesAndLayouts,pageRecords,layoutRecords} from '../../src/configuration/pages-layouts.js';
import {pageDefinitions,pageNames} from '../../src/pages/index.js';
import {canOpenPage,resolvePageAccess,resolveTargetAccess} from '../../src/functions/security.js';

test('Notion Pages & Layouts registry preserves all 27 active source rows',()=>{
  assert.equal(pagesAndLayouts.length,27);
  assert.equal(pageRecords.length,10);
  assert.equal(layoutRecords.length,17);
  assert.equal(new Set(pagesAndLayouts.map(item=>item.pageId)).size,27);
});

test('source records are preserved by Notion page ID, not inferred from names or slugs',()=>{
  assert.equal(new Set(pagesAndLayouts.map(item=>item.pageId)).size,pagesAndLayouts.length);
  assert.ok(pagesAndLayouts.every(item=>item.name && item.slug));
});

test('only Page records are exposed as page routes',()=>{
  assert.deepEqual(pageNames,pageRecords.map(item=>item.slug));
  assert.deepEqual(pageNames,['account','activity-log','administration','content','customization','dashboard','home','media','preference','setting']);
  assert.equal(pageDefinitions.length,pageRecords.length);
  assert.ok(!pageNames.includes('overview'));
  assert.ok(!pageNames.includes('sign-in'));
  assert.ok(!pageNames.includes('sign-up'));
});

test('page authorization follows the Notion Permission role selection',()=>{
  assert.equal(canOpenPage('Visitor','home'),true);
  assert.equal(canOpenPage('Member','home'),true);
  assert.equal(canOpenPage('Visitor','account'),false);
  assert.equal(canOpenPage('Member','account'),true);
  assert.equal(canOpenPage('Admin','dashboard'),true);
  assert.equal(canOpenPage('Member','dashboard'),false);
  assert.equal(canOpenPage('Owner','dashboard'),true);
});

test('protected pages require authentication and role authorization',()=>{
  assert.deepEqual(resolvePageAccess(false,'account','Visitor'),{page:'sign-in',redirect:'sign-in'});
  assert.deepEqual(resolvePageAccess(true,'dashboard','Member'),{page:'permission-denied',redirect:'permission-denied'});
  assert.deepEqual(resolvePageAccess(false,'home','Visitor'),{page:'home',redirect:null});
});

test('Purpose and Parent are preserved for each Page and Layout record',()=>{
  assert.ok(pagesAndLayouts.every(record=>['Presentation','Management','Statement','Authentication'].includes(record.purpose)));
  assert.deepEqual(layoutRecords.find(record=>record.pageId==='437ad32e3574811d9721f787d9fb625c').parentPageIds,['437ad32e3574813bba46dac6577d6ee5']);
  assert.deepEqual(pageRecords.find(record=>record.slug==='dashboard').parentPageIds,['437ad32e357481bfbd96eaefdfca0fd7']);
  assert.equal(layoutRecords.filter(record=>record.slug==='region').length,1);
  assert.equal(layoutRecords.find(record=>record.name==='Overview').slug,'overview');
  assert.ok(!layoutRecords.some(record=>['list/(category-slug)','detail/(item-slug)'].includes(record.slug)));
  const pageIds=new Set(pageRecords.map(page=>page.pageId));
  assert.ok(layoutRecords.every(layout=>layout.parentPageIds.every(parentId=>pageIds.has(parentId))));
});

test('Notion Tag values are preserved and Default Layout is resolved only when unique',()=>{
  assert.ok(pagesAndLayouts.every(record=>Array.isArray(record.tags)));
  assert.equal(pageDefinitions.find(page=>page.slug==='home').defaultLayout.name,'Overview');
  assert.equal(pageDefinitions.find(page=>page.slug==='account').defaultLayout.name,'Profile');
  assert.equal(pageDefinitions.find(page=>page.slug==='content').defaultLayout.name,'Relation');
  assert.equal(pageDefinitions.find(page=>page.slug==='preference').defaultLayout.name,'Region');
  assert.equal(pageDefinitions.find(page=>page.slug==='setting').defaultLayout.name,'Brand');
  assert.equal(pageDefinitions.find(page=>page.slug==='customization').defaultLayout.name,'Theme');
  assert.equal(pageDefinitions.find(page=>page.slug==='dashboard').defaultLayout,null);
});

test('Layouts with Parent relations point to active Page records',()=>{
  const pageIds=new Set(pageRecords.map(page=>page.pageId));
  assert.ok(layoutRecords.every(layout=>layout.parentPageIds.every(parentId=>pageIds.has(parentId))));
});

test('Sign In authentication exception is public but Sign Up still requires Account Page permission',()=>{
  const signIn=layoutRecords.find(layout=>layout.codeName==='layout-sign-in');
  const signUp=layoutRecords.find(layout=>layout.codeName==='layout-sign-up');
  assert.ok(signIn.permissions.includes('Visitor'));
  assert.ok(signUp.permissions.includes('Visitor'));
  assert.deepEqual(resolveTargetAccess(false,'account',signIn,'Visitor'),{page:'account',redirect:null});
  assert.deepEqual(resolveTargetAccess(false,'account',signUp,'Visitor'),{page:'sign-in',redirect:'sign-in'});
});
