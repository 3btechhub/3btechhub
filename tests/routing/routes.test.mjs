import test from 'node:test';
import assert from 'node:assert/strict';
import {pageDefinitions,pageNames,layoutDefinitions} from '../../src/pages/index.js';
import {normalizeInternalRoute,currentRoute,resolveRoutePath} from '../../src/functions/routing.js';
import {resolvePageAccess,resolveTargetAccess,canOpenPage} from '../../src/functions/security.js';

test('only Notion Page records are routable; authentication screens are Account layouts',()=>{
  assert.deepEqual(pageNames,['account','activity-log','administration','content','customization','home','maintenance','media','preference','setting']);
  assert.equal(new Set(pageNames).size,pageNames.length);
  assert.equal(pageDefinitions.length,10);
  assert.ok(!pageNames.includes('sign-in'));
  assert.ok(!pageNames.includes('sign-up'));
  assert.ok(!pageNames.includes('profile'));
});

test('route normalization accepts Page routes and parent-scoped Layout routes only',()=>{
  assert.equal(normalizeInternalRoute('home',pageNames),'home');
  assert.equal(normalizeInternalRoute('account',pageNames),'account');
  assert.equal(normalizeInternalRoute('account/profile',pageNames),'account/profile');
  assert.equal(normalizeInternalRoute('account/sign-in',pageNames),'account/sign-in');
  assert.equal(normalizeInternalRoute('account/sign-up',pageNames),'account/sign-up');
  for(const path of ['sign-in','sign-up','dashboard','profile','detail','notification','unknown','account/extra','../home','home?next=evil','list/Bad-Slug','list/category/extra','detail','detail/item/extra'])assert.equal(normalizeInternalRoute(path,pageNames),'');
  assert.equal(normalizeInternalRoute('list',pageNames),'list');
  assert.equal(normalizeInternalRoute('list/television',pageNames),'list/television');
  assert.equal(normalizeInternalRoute('detail/mobile-phone',pageNames),'detail/mobile-phone');
  assert.equal(layoutDefinitions.find(layout=>layout.codeName==='layout-list').slug,'list/(category-slug)');
  assert.equal(layoutDefinitions.find(layout=>layout.codeName==='layout-detail').slug,'detail/(item-slug)');
});

test('protected destination is restored only when it is a valid Page or scoped Layout route',()=>{
  assert.equal(normalizeInternalRoute('maintenance',pageNames),'maintenance');
  assert.equal(normalizeInternalRoute('activity-log',pageNames),'activity-log');
  assert.equal(normalizeInternalRoute('content/item',pageNames),'content/item');
  assert.equal(normalizeInternalRoute('account/sign-in',pageNames),'account/sign-in');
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

test('unauthenticated protected Page routes redirect to Account Sign In; public Page remains public',()=>{
  assert.deepEqual(resolvePageAccess(false,'account','Visitor'),{page:'sign-in',redirect:'sign-in'});
  assert.deepEqual(resolvePageAccess(false,'home','Visitor'),{page:'home',redirect:null});
  assert.deepEqual(resolvePageAccess(true,'maintenance','Member'),{page:'permission-denied',redirect:'permission-denied'});
  assert.deepEqual(resolvePageAccess(true,'maintenance','Admin'),{page:'maintenance',redirect:null});
});

test('unauthenticated users can reach only the authentication layouts under Account',()=>{
  const signIn=layoutDefinitions.find(layout=>layout.codeName==='layout-sign-in');
  const signUp=layoutDefinitions.find(layout=>layout.codeName==='layout-sign-up');
  const profile=layoutDefinitions.find(layout=>layout.codeName==='layout-profile');
  assert.deepEqual(resolveTargetAccess(false,'account',signIn,'Visitor'),{page:'account',redirect:null});
  assert.deepEqual(resolveTargetAccess(false,'account',signUp,'Visitor'),{page:'account',redirect:null});
  assert.deepEqual(resolveTargetAccess(false,'account',profile,'Visitor'),{page:'sign-in',redirect:'sign-in'});
  assert.deepEqual(resolveTargetAccess(true,'account',profile,'Member'),{page:'account',redirect:null});
  assert.deepEqual(resolveTargetAccess(true,'account',profile,'Visitor'),{page:'permission-denied',redirect:'permission-denied'});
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

test('browser parser recognizes the Root, Page and parent-scoped Layout paths',()=>{
  const original=globalThis.location;
  try{
    for(const [pathname,expected] of [['/3btechhub/','home'],['/3btechhub/home','home'],['/3btechhub/account','account'],['/3btechhub/account/sign-in','account'],['/3btechhub/account/sign-up','account'],['/3btechhub/sign-in','not-found'],['/3btechhub/dashboard','not-found'],['/3btechhub/list','home'],['/3btechhub/list/television','home'],['/3btechhub/detail/mobile-phone','home'],['/3btechhub/detail','not-found'],['/3btechhub/list/television/extra','not-found'],['/3btechhub/maintenance/extra','not-found'],['/3btechhub/this-page-does-not-exist','not-found']]){
      globalThis.location={pathname};
      assert.equal(currentRoute().page,expected,pathname);
    }
    globalThis.location={pathname:'/3btechhub/account/sign-in'};
    assert.deepEqual(currentRoute(),{page:'account',layout:'sign-in',path:'account/sign-in'});
    globalThis.location={pathname:'/3btechhub/account/sign-up'};
    assert.deepEqual(currentRoute(),{page:'account',layout:'sign-up',path:'account/sign-up'});
    globalThis.location={pathname:'/3btechhub/list/television'};
    assert.deepEqual(currentRoute(),{page:'home',layout:'list',categorySlug:'television',path:'list/television'});
    globalThis.location={pathname:'/3btechhub/detail/mobile-phone'};
    assert.deepEqual(currentRoute(),{page:'home',layout:'detail',itemSlug:'mobile-phone',path:'detail/mobile-phone'});
  }finally{if(original===undefined)delete globalThis.location;else globalThis.location=original;}
});

test('Page default Layout is selected and explicit Layout routes remain parent-scoped',()=>{
  assert.deepEqual(resolveRoutePath(''),{page:'home',layout:'overview',path:'home'});
  assert.deepEqual(resolveRoutePath('maintenance'),{page:'maintenance',layout:'dashboard',path:'maintenance'});
  assert.deepEqual(resolveRoutePath('account'),{page:'account',layout:'profile',path:'account'});
  assert.deepEqual(resolveRoutePath('content'),{page:'content',layout:'relation',path:'content'});
  assert.deepEqual(resolveRoutePath('setting'),{page:'setting',layout:'brand',path:'setting'});
  assert.deepEqual(resolveRoutePath('customization'),{page:'customization',layout:'theme',path:'customization'});
  assert.deepEqual(resolveRoutePath('account/sign-in'),{page:'account',layout:'sign-in',path:'account/sign-in'});
  assert.deepEqual(resolveRoutePath('account/sign-up'),{page:'account',layout:'sign-up',path:'account/sign-up'});
  assert.deepEqual(resolveRoutePath('content/item'),{page:'content',layout:'item',path:'content/item'});
  assert.deepEqual(resolveRoutePath('administration/role'),{page:'administration',layout:'role',path:'administration/role'});
});
