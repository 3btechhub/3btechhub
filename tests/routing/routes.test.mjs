import test from 'node:test';
import assert from 'node:assert/strict';
import {pageDefinitions,pageNames} from '../../src/pages/index.js';
import {normalizeInternalRoute,currentRoute} from '../../src/functions/routing.js';
import {resolvePageAccess,canOpenPage} from '../../src/functions/security.js';

test('only Notion Page records and Account auth layout adapters are routable',()=>{
  assert.deepEqual(pageNames,['error','administration','media','home','preference','account','customization','maintenance','content','activity-log','setting','sign-in','sign-up']);
  assert.equal(new Set(pageNames).size,pageNames.length);
  assert.equal(pageDefinitions.length,11);
  assert.ok(!pageNames.includes('list'));
  assert.ok(!pageNames.includes('detail'));
});

test('route normalization accepts database pages and rejects layouts or unknown routes',()=>{
  const allowed=pageNames;
  assert.equal(normalizeInternalRoute('home',allowed),'home');
  assert.equal(normalizeInternalRoute('account',allowed),'account');
  assert.equal(normalizeInternalRoute('sign-in',allowed),'');
  for(const path of ['dashboard','profile','list','detail','notification','unknown','account/extra','../home','home?next=evil'])assert.equal(normalizeInternalRoute(path,allowed),'');
});

test('protected destination is restored only when it is a valid page route',()=>{
  assert.equal(normalizeInternalRoute('maintenance',pageNames),'maintenance');
  assert.equal(normalizeInternalRoute('activity-log',pageNames),'activity-log');
});

test('Notion Permission multi-select determines page access by role',()=>{
  assert.equal(canOpenPage('Visitor','home'),true);
  assert.equal(canOpenPage('Member','home'),true);
  assert.equal(canOpenPage('Visitor','account'),false);
  assert.equal(canOpenPage('Member','account'),true);
  assert.equal(canOpenPage('Admin','maintenance'),true);
  assert.equal(canOpenPage('Member','maintenance'),false);
  assert.equal(canOpenPage('Owner','maintenance'),true);
});

test('unauthenticated protected pages require sign in; public pages remain public',()=>{
  assert.deepEqual(resolvePageAccess(false,'account','Visitor'),{page:'sign-in',redirect:'sign-in'});
  assert.deepEqual(resolvePageAccess(false,'home','Visitor'),{page:'home',redirect:null});
  assert.deepEqual(resolvePageAccess(true,'maintenance','Member'),{page:'permission-denied',redirect:'permission-denied'});
  assert.deepEqual(resolvePageAccess(true,'maintenance','Admin'),{page:'maintenance',redirect:null});
});

test('browser parser recognizes path shape; renderer validates it against Notion Page registry',()=>{
  const original=globalThis.location;
  try{
    for(const [pathname,expected] of [['/3btechhub/','home'],['/3btechhub/home','home'],['/3btechhub/account','account'],['/3btechhub/dashboard','dashboard'],['/3btechhub/list','not-found'],['/3btechhub/detail/mobile-phone','not-found'],['/3btechhub/maintenance/extra','not-found']]){
      globalThis.location={pathname};
      assert.equal(currentRoute().page,expected,pathname);
      if(!pageNames.includes(expected)&&!['not-found','permission-denied'].includes(expected))assert.equal(canOpenPage('Visitor',expected),false);
    }
  }finally{
    if(original===undefined)delete globalThis.location;else globalThis.location=original;
  }
});
