import test from 'node:test';
import assert from 'node:assert/strict';
import {pageDefinitions,pageNames,layoutDefinitions,rootDestination,registryRecords} from '../../src/pages/index.js';
import {normalizeInternalRoute,currentRoute,resolveRoutePath} from '../../src/functions/routing.js';
import {resolvePageAccess,resolveTargetAccess,canOpenPage} from '../../src/functions/security.js';

test('only Registry Page records are routable and Root destination is Placement-driven',()=>{
  assert.equal(pageDefinitions.length,23);
  assert.equal(layoutDefinitions.length,40);
  assert.equal(registryRecords.length,359);
  assert.equal(new Set(pageNames).size,pageNames.length);
  assert.equal(rootDestination?.name,'Home Page');
  assert.equal(resolveRoutePath('').page,'home-page');
  assert.equal(resolveRoutePath('').path,'');
  assert.deepEqual(resolveRoutePath('home'),{page:'home-page',path:'home'});
});

test('only explicit Root-to-Page and Page-to-Layout placements determine route structure',()=>{
  const homePage=pageDefinitions.find(page=>page.name==='Home Page');
  assert.deepEqual(homePage.layouts.map(layout=>layout.name),['Landing Page Layout']);
  assert.equal(layoutDefinitions.filter(layout=>layout.parentPageIds.length).length,1);
  assert.equal(layoutDefinitions.some(layout=>layout.name==='Profile Layout' && layout.parentPageIds.length),false);
});

test('Page slugs are formula-derived from Registry Name; Layout names are not routable',()=>{
  assert.equal(normalizeInternalRoute('home-page'), 'home-page');
  assert.equal(normalizeInternalRoute('sign-in'), 'sign-in');
  assert.equal(normalizeInternalRoute('sign-up'), 'sign-up');
  assert.equal(normalizeInternalRoute('account'), '');
  assert.equal(normalizeInternalRoute('profile'), '');
  assert.equal(normalizeInternalRoute('landing-page-layout'), '');
  assert.equal(normalizeInternalRoute('unknown'), '');
  assert.equal(normalizeInternalRoute('../home-page'), '');
});

test('Root URL resolves to Home Page; explicit Page URLs resolve from Registry',()=>{
  const original=globalThis.location;
  try{
    globalThis.location={pathname:'/3btechhub/'};
    assert.deepEqual(currentRoute(),{page:'home-page',path:''});
    globalThis.location={pathname:'/3btechhub/sign-in'};
    assert.deepEqual(currentRoute(),{page:'sign-in',path:'sign-in'});
    globalThis.location={pathname:'/3btechhub/not-found'};
    assert.deepEqual(currentRoute(),{page:'not-found',path:'not-found'});
    globalThis.location={pathname:'/3btechhub/nonexistent'};
    assert.deepEqual(currentRoute(),{page:'not-found',path:'nonexistent'});
  }finally{if(original===undefined)delete globalThis.location;else globalThis.location=original;}
});

test('public routes are limited to the explicitly public homepage and authentication pages',()=>{
  assert.equal(canOpenPage('Visitor','home-page'),true);
  assert.equal(canOpenPage('Member','home-page'),true);
  assert.equal(canOpenPage('Admin','home-page'),true);
  assert.equal(canOpenPage('Visitor','sign-in'),true);
  assert.equal(canOpenPage('Visitor','sign-up'),true);
  assert.equal(canOpenPage('Visitor','about-page'),false);
  assert.equal(canOpenPage('Member','about-page'),false);
  assert.equal(canOpenPage('Admin','about-page'),false);
  assert.equal(canOpenPage('Admin','media'),true);
  assert.equal(canOpenPage('Admin','notification-page'),true);
  assert.equal(canOpenPage('Member','media'),false);
  assert.equal(canOpenPage('Member','notification-page'),false);
  assert.equal(canOpenPage('Visitor','media'),false);
  assert.equal(canOpenPage('Visitor','notification-page'),false);
  assert.equal(canOpenPage('Owner','about-page'),true);
});

test('unauthenticated protected Page redirects to Sign In; denied authenticated Page goes to Access Denied',()=>{
  assert.deepEqual(resolvePageAccess(false,'about-page','Visitor'),{page:'sign-in',redirect:'sign-in'});
  assert.deepEqual(resolvePageAccess(true,'about-page','Member'),{page:'access-denied',redirect:'access-denied'});
  assert.deepEqual(resolvePageAccess(true,'about-page','Owner'),{page:'about-page',redirect:null});
  assert.deepEqual(resolveTargetAccess(false,'home-page',null,'Visitor'),{page:'home-page',redirect:null});
  assert.deepEqual(resolvePageAccess(true,'media','Admin'),{page:'media',redirect:null});
  assert.deepEqual(resolvePageAccess(true,'notification-page','Member'),{page:'access-denied',redirect:'access-denied'});
});
