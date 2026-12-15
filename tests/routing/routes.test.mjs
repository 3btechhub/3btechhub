import test from 'node:test';
import assert from 'node:assert/strict';
import {pageDefinitions,pageNames,layoutDefinitions} from '../../src/pages/index.js';
import {normalizeInternalRoute,currentRoute,resolveRoutePath} from '../../src/functions/routing.js';
import {resolvePageAccess,resolveTargetAccess,canOpenPage} from '../../src/functions/security.js';

test('only Notion Page records and Account auth layout adapters are routable',()=>{
  assert.deepEqual(pageNames,['account','activity-log','administration','content','customization','home','maintenance','media','preference','setting','sign-in','sign-up']);
  assert.equal(new Set(pageNames).size,pageNames.length);
  assert.equal(pageDefinitions.length,10);
  assert.ok(!pageNames.includes('list'));
  assert.ok(!pageNames.includes('detail'));
});

test('route normalization accepts database pages and rejects layouts or unknown routes',()=>{
  const allowed=pageNames;
  assert.equal(normalizeInternalRoute('home',allowed),'home');
  assert.equal(normalizeInternalRoute('account',allowed),'account');
  assert.equal(normalizeInternalRoute('sign-in',allowed),'');
  for(const path of ['dashboard','profile','detail','notification','unknown','account/extra','../home','home?next=evil','list/Bad-Slug','list/category/extra','detail','detail/item/extra'])assert.equal(normalizeInternalRoute(path,allowed),'');
  assert.equal(normalizeInternalRoute('list',allowed),'list');
  assert.equal(normalizeInternalRoute('list/television',allowed),'list/television');
  assert.equal(normalizeInternalRoute('detail/mobile-phone',allowed),'detail/mobile-phone');
  assert.equal(layoutDefinitions.find(layout=>layout.codeName==='layout-list').slug,'list/(category-slug)');
  assert.equal(layoutDefinitions.find(layout=>layout.codeName==='layout-detail').slug,'detail/(item-slug)');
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

test('unknown direct URL is classified for immediate Not Found fallback',()=>{
  const original=globalThis.location;
  try{
    globalThis.location={pathname:'/3btechhub/this-page-does-not-exist'};
    const route=currentRoute();
    assert.equal(route.page,'not-found');
    assert.equal(route.layout,undefined);
    assert.equal(pageNames.includes(route.page),false);
  }finally{if(original===undefined)delete globalThis.location;else globalThis.location=original;}
});

test('browser parser recognizes path shape; renderer validates it against Notion Page registry',()=>{
  const original=globalThis.location;
  try{
    for(const [pathname,expected] of [['/3btechhub/','home'],['/3btechhub/home','home'],['/3btechhub/account','account'],['/3btechhub/dashboard','not-found'],['/3btechhub/list','home'],['/3btechhub/list/television','home'],['/3btechhub/detail/mobile-phone','home'],['/3btechhub/detail','not-found'],['/3btechhub/list/television/extra','not-found'],['/3btechhub/maintenance/extra','not-found'],['/3btechhub/this-page-does-not-exist','not-found']]){
      globalThis.location={pathname};
      assert.equal(currentRoute().page,expected,pathname);
      if(!pageNames.includes(expected)&&!['not-found','permission-denied'].includes(expected))assert.equal(canOpenPage('Visitor',expected),false);
    }
    globalThis.location={pathname:'/3btechhub/detail'};
    assert.deepEqual(currentRoute(),{page:'not-found',path:'detail'});
    globalThis.location={pathname:'/3btechhub/list/television'};
    assert.deepEqual(currentRoute(),{page:'home',layout:'list',categorySlug:'television',path:'list/television'});
    globalThis.location={pathname:'/3btechhub/detail/mobile-phone'};
    assert.deepEqual(currentRoute(),{page:'home',layout:'detail',itemSlug:'mobile-phone',path:'detail/mobile-phone'});
  }finally{
    if(original===undefined)delete globalThis.location;else globalThis.location=original;
  }
});


test('root and Page routes apply the unique Notion Default Layout',()=>{
  assert.deepEqual(resolveRoutePath(''),{page:'home',layout:'overview',path:'home'});
  assert.deepEqual(resolveRoutePath('maintenance'),{page:'maintenance',layout:'dashboard',path:'maintenance'});
  assert.deepEqual(resolveRoutePath('account'),{page:'account',layout:'profile',path:'account'});
  assert.deepEqual(resolveRoutePath('content'),{page:'content',layout:'relation',path:'content'});
  assert.deepEqual(resolveRoutePath('setting'),{page:'setting',layout:'brand',path:'setting'});
  assert.deepEqual(resolveRoutePath('customization'),{page:'customization',layout:'theme',path:'customization'});
});

test('Layout routes resolve through their parent Page, including parameterized layouts',()=>{
  assert.deepEqual(resolveRoutePath('list/electronics'),{page:'home',layout:'list',path:'list/electronics',categorySlug:'electronics'});
  assert.deepEqual(resolveRoutePath('detail/receiver'),{page:'home',layout:'detail',path:'detail/receiver',itemSlug:'receiver'});
  assert.deepEqual(resolveRoutePath('content/item'),{page:'content',layout:'item',path:'content/item'});
  assert.deepEqual(resolveRoutePath('administration/role'),{page:'administration',layout:'role',path:'administration/role'});
});

test('pending protected Layout routes survive normalization for post-sign-in reauthorization',()=>{
  assert.equal(normalizeInternalRoute('content/item',pageNames),'content/item');
  assert.equal(normalizeInternalRoute('list/electronics',pageNames),'list/electronics');
  assert.equal(normalizeInternalRoute('sign-in',pageNames),'');
  assert.equal(normalizeInternalRoute('missing/route',pageNames),'');
});

test('Layout permissions are checked only after the Page authentication decision',()=>{
  const profile=layoutDefinitions.find(layout=>layout.codeName==='layout-profile');
  assert.deepEqual(resolveTargetAccess(false,'account',profile,'Visitor'),{page:'sign-in',redirect:'sign-in'});
  assert.deepEqual(resolveTargetAccess(true,'account',profile,'Member'),{page:'account',redirect:null});
});
