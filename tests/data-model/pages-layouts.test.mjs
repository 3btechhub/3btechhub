import test from 'node:test';
import assert from 'node:assert/strict';
import {pagesAndLayouts,pageRecords,layoutRecords} from '../../src/configuration/pages-layouts.js';
import {pageDefinitions,pageNames} from '../../src/pages/index.js';
import {canOpenPage,resolvePageAccess} from '../../src/functions/security.js';

test('Notion Pages & Layouts registry preserves all 39 source rows',()=>{
  assert.equal(pagesAndLayouts.length,39);
  assert.equal(pageRecords.length,11);
  assert.equal(layoutRecords.length,28);
  assert.equal(new Set(pagesAndLayouts.map(item=>item.pageId)).size,39);
});

test('duplicate names and slugs remain separate source records',()=>{
  for(const [key,count] of [['Item',2],['Catagory',2],['Region',2]])assert.equal(pagesAndLayouts.filter(item=>item.name===key).length,count);
  for(const [key,count] of [['item',2],['catagory',2],['region',2]])assert.equal(pagesAndLayouts.filter(item=>item.slug===key).length,count);
});

test('only Page records are exposed as page routes',()=>{
  assert.deepEqual(pageNames.slice(0,-2),pageRecords.map(item=>item.slug));
  assert.equal(pageDefinitions.length,pageRecords.length);
  assert.ok(!pageNames.includes('dashboard'));
  assert.ok(!pageNames.includes('list'));
  assert.ok(!pageNames.includes('detail'));
});

test('page authorization follows the Notion Permission role selection',()=>{
  assert.equal(canOpenPage('Visitor','home'),true);
  assert.equal(canOpenPage('Member','home'),true);
  assert.equal(canOpenPage('Visitor','account'),false);
  assert.equal(canOpenPage('Member','account'),true);
  assert.equal(canOpenPage('Admin','maintenance'),true);
  assert.equal(canOpenPage('Member','maintenance'),false);
  assert.equal(canOpenPage('Owner','maintenance'),true);
});

test('protected pages require authentication and role authorization',()=>{
  assert.deepEqual(resolvePageAccess(false,'account','Visitor'),{page:'sign-in',redirect:'sign-in'});
  assert.deepEqual(resolvePageAccess(true,'maintenance','Member'),{page:'permission-denied',redirect:'permission-denied'});
  assert.deepEqual(resolvePageAccess(false,'home','Visitor'),{page:'home',redirect:null});
});


test('Purpose and Parent are preserved for each Notion Page and Layout record',()=>{
  assert.ok(pagesAndLayouts.every(record=>['Presentation','Management','Statement','Authentication'].includes(record.purpose)));
  assert.deepEqual(layoutRecords.find(record=>record.pageId==='437ad32e3574811d9721f787d9fb625c').parentPageIds,['437ad32e3574813bba46dac6577d6ee5']);
  assert.equal(layoutRecords.filter(record=>record.slug==='item').length,2);
  assert.equal(layoutRecords.filter(record=>record.slug==='region').length,2);
});
