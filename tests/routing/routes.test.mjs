import test from 'node:test';
import assert from 'node:assert/strict';
import {pageDefinitions,pageNames,layoutDefinitions} from '../../src/pages/index.js';
import {normalizeInternalRoute,currentRoute,resolveRoutePath} from '../../src/functions/routing.js';
import {resolvePageAccess,resolveTargetAccess,canOpenPage} from '../../src/functions/security.js';

test('only active Notion Page records are routable',()=>{
  assert.deepEqual(pageNames,['account','activity-log','administration','content','customization','dashboard','home','media','preference','setting']);
  assert.equal(new Set(pageNames).size,pageNames.length);
  assert.equal(pageDefinitions.length,10);
  assert.equal(layoutDefinitions.length,17);
});

test('route normalization accepts Page routes and parent-scoped Layout routes only',()=>{
  for(const path of ['home','dashboard','account','account/profile','account/sign-in','account/sign-up','setting/brand','setting/navigation','setting/notification','content/relation','content/photo','content/video','preference/region','preference/language','administration/role','administration/permission','administration/user','customization/theme','media/icon']) {
    assert.equal(normalizeInternalRoute(path,pageNames),path);
  }
  for(const path of ['sign-in','sign-up','maintenance/dashboard','content/item','list','list/television','detail/mobile-phone','notification','profile','dashboard/overview','unknown','account/extra','../home','home?next=evil']) {
    assert.equal(normalizeInternalRoute(path,pageNames),'');
  }
});

test('protected destination is restored only when it is a valid Page or scoped Layout route',()=>{
  assert.equal(normalizeInternalRoute('dashboard',pageNames),'dashboard');
  assert.equal(normalizeInternalRoute('activity-log',pageNames),'activity-log');
  assert.equal(normalizeInternalRoute('content/photo',pageNames),'content/photo');
  assert.equal(normalizeInternalRoute('account/sign-in',pageNames),'account/sign-in');
});

test('Notion Permission multi-select determines page access by role',()=>{
  assert.equal(canOpenPage('Visitor','home'),true);
  assert.equal(canOpenPage('Member','home'),true);
  assert.equal(canOpenPage('Visitor','account'),false);
  assert.equal(canOpenPage('Member','account'),true);
  assert.equal(canOpenPage('Admin','dashboard'),true);
  assert.equal(canOpenPage('Member','dashboard'),false);
  assert.equal(canOpenPage('Owner','dashboard'),true);
});

test('unauthenticated protected Page routes redirect to Account Sign In; public Page remains public',()=>{
  assert.deepEqual(resolvePageAccess(false,'account','Visitor'),{page:'sign-in',redirect:'sign-in'});
  assert.deepEqual(resolvePageAccess(false,'home','Visitor'),{page:'home',redirect:null});
  assert.deepEqual(resolvePageAccess(true,'dashboard','Member'),{page:'permission-denied',redirect:'permission-denied'});
  assert.deepEqual(resolvePageAccess(true,'dashboard','Admin'),{page:'dashboard',redirect:null});
});

test('Sign In is the explicit public authentication exception; Sign Up remains subject to Account Page permission',()=>{
  const signIn=layoutDefinitions.find(layout=>layout.codeName==='layout-sign-in');
  const signUp=layoutDefinitions.find(layout=>layout.codeName==='layout-sign-up');
  const profile=layoutDefinitions.find(layout=>layout.codeName==='layout-profile');
  assert.deepEqual(resolveTargetAccess(false,'account',signIn,'Visitor'),{page:'account',redirect:null});
  assert.deepEqual(resolveTargetAccess(true,'account',signIn,'Visitor'),{page:'account',redirect:null});
  assert.deepEqual(resolveTargetAccess(false,'account',signUp,'Visitor'),{page:'sign-in',redirect:'sign-in'});
  assert.deepEqual(resolveTargetAccess(true,'account',signUp,'Visitor'),{page:'permission-denied',redirect:'permission-denied'});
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

test('browser parser recognizes Root, Page and parent-scoped Layout paths',()=>{
  const original=globalThis.location;
  try{
    for(const [pathname,expected] of [['/3btechhub/','home'],['/3btechhub/home','home'],['/3btechhub/dashboard','dashboard'],['/3btechhub/account','account'],['/3btechhub/account/sign-in','account'],['/3btechhub/account/sign-up','account'],['/3btechhub/sign-in','not-found'],['/3btechhub/maintenance/dashboard','not-found'],['/3btechhub/content/item','not-found'],['/3btechhub/setting/brand','setting'],['/3btechhub/this-page-does-not-exist','not-found']]){
      globalThis.location={pathname};
      assert.equal(currentRoute().page,expected,pathname);
    }
    globalThis.location={pathname:'/3btechhub/account/sign-in'};
    assert.deepEqual(currentRoute(),{page:'account',layout:'sign-in',path:'account/sign-in'});
    globalThis.location={pathname:'/3btechhub/setting/notification'};
    assert.deepEqual(currentRoute(),{page:'setting',layout:'notification',path:'setting/notification'});
    globalThis.location={pathname:'/3btechhub/content/photo'};
    assert.deepEqual(currentRoute(),{page:'content',layout:'photo',path:'content/photo'});
  }finally{if(original===undefined)delete globalThis.location;else globalThis.location=original;}
});

test('Page default Layout is selected and explicit Layout routes remain parent-scoped',()=>{
  assert.deepEqual(resolveRoutePath(''),{page:'home',layout:'overview',path:'home'});
  assert.deepEqual(resolveRoutePath('dashboard'),{page:'dashboard',path:'dashboard'});
  assert.deepEqual(resolveRoutePath('account'),{page:'account',layout:'profile',path:'account'});
  assert.deepEqual(resolveRoutePath('content'),{page:'content',layout:'relation',path:'content'});
  assert.deepEqual(resolveRoutePath('setting'),{page:'setting',layout:'brand',path:'setting'});
  assert.deepEqual(resolveRoutePath('customization'),{page:'customization',layout:'theme',path:'customization'});
  assert.deepEqual(resolveRoutePath('preference'),{page:'preference',layout:'region',path:'preference'});
  assert.deepEqual(resolveRoutePath('account/sign-in'),{page:'account',layout:'sign-in',path:'account/sign-in'});
  assert.deepEqual(resolveRoutePath('account/sign-up'),{page:'account',layout:'sign-up',path:'account/sign-up'});
  assert.deepEqual(resolveRoutePath('content/photo'),{page:'content',layout:'photo',path:'content/photo'});
  assert.deepEqual(resolveRoutePath('administration/role'),{page:'administration',layout:'role',path:'administration/role'});
});
