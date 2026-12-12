import test from 'node:test';
import assert from 'node:assert/strict';
import {pageDefinitions,pageNames} from '../../src/pages/index.js';
test('all Notion-defined routes are registered once',()=>{assert.equal(new Set(pageNames).size,pageNames.length);for(const route of ['home','list','detail','sign-in','sign-up','profile','dashboard','content','media','notification','administration','customization','preference','setting','activities-logs'])assert.ok(pageNames.includes(route));});
test('public and permission-protected access tiers are used for page registry',()=>{assert.deepEqual([...new Set(pageDefinitions.map(p=>p.access))].sort(),['Permission','Visitor'].sort());});
import {normalizeInternalRoute} from '../../src/functions/routing.js';
test('protected destination can be safely restored after sign in',()=>{
  const allowed=['home','list','detail','profile','dashboard','content','sign-in','sign-up'];
  assert.equal(normalizeInternalRoute('dashboard',allowed),'dashboard');
  assert.equal(normalizeInternalRoute('list/television',allowed),'list/television');
  assert.equal(normalizeInternalRoute('detail/led-tv',allowed),'detail/led-tv');
});
test('pending destination rejects external, unknown and malformed routes',()=>{
  const allowed=['home','list','detail','profile','dashboard','content','sign-in','sign-up'];
  for(const path of ['https://evil.example','//evil.example','unknown','dashboard/extra','detail','detail/a/b','../dashboard','sign-in','sign-up','dashboard?next=evil'])assert.equal(normalizeInternalRoute(path,allowed),'');
});

import {resolvePageAccess} from '../../src/functions/security.js';
test('unauthenticated protected routes go to sign in first',()=>{
  assert.deepEqual(resolvePageAccess(false,'dashboard','Visitor',new Set()),{page:'sign-in',redirect:'sign-in'});
});
test('authenticated accounts without page permission are denied',()=>{
  assert.deepEqual(resolvePageAccess(true,'dashboard','Member',new Set()),{page:'permission-denied',redirect:'permission-denied'});
  assert.deepEqual(resolvePageAccess(true,'dashboard','Visitor',new Set()),{page:'permission-denied',redirect:'permission-denied'});
});
test('authenticated accounts with the required permission reach the requested page',()=>{
  assert.deepEqual(resolvePageAccess(true,'dashboard','Member',new Set(['dashboard.read'])),{page:'dashboard',redirect:null});
});
test('public pages remain available without authentication',()=>{
  assert.deepEqual(resolvePageAccess(false,'home','Visitor',new Set()),{page:'home',redirect:null});
});

import {currentRoute} from '../../src/functions/routing.js';
test('direct browser routes reject extra segments and malformed slugs',()=>{
  const original=globalThis.location;
  const cases=[
    ['/3btechhub/','home'],
    ['/3btechhub/list','list'],
    ['/3btechhub/detail','not-found'],
    ['/3btechhub/list/television','list'],
    ['/3btechhub/detail/mobile-phone','detail'],
    ['/3btechhub/dashboard/extra','not-found'],
    ['/3btechhub/detail/mobile-phone/extra','not-found'],
    ['/3btechhub/detail/Mobile-Phone','not-found'],
    ['/elsewhere/dashboard','not-found']
  ];
  try{
    for(const [pathname,expected] of cases){
      globalThis.location={pathname};
      assert.equal(currentRoute().page,expected,pathname);
    }
  }finally{
    if(original===undefined)delete globalThis.location;
    else globalThis.location=original;
  }
});
