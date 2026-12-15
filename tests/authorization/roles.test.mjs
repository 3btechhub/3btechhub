import test from 'node:test';
import assert from 'node:assert/strict';
import {canOpenPage,can,pageAccess,resolvePageAccess,resolveTargetAccess} from '../../src/functions/security.js';
import {layoutDefinitions} from '../../src/pages/index.js';

test('Visitor can access only Page records that include Visitor plus system fallback screens',()=>{
  for(const page of ['home','not-found','permission-denied'])assert.equal(canOpenPage('Visitor',page),true);
  assert.equal(canOpenPage('Visitor','error'),false);
  assert.equal(canOpenPage('Visitor','sign-in'),false);
  assert.equal(canOpenPage('Visitor','sign-up'),false);
  for(const page of ['account','administration','media','preference','customization','dashboard','content','activity-log','setting'])assert.equal(canOpenPage('Visitor',page),false);
});

test('Member and Admin access follows each Page Permission multi-select',()=>{
  assert.equal(canOpenPage('Member','home'),true);
  assert.equal(canOpenPage('Member','account'),true);
  assert.equal(canOpenPage('Member','dashboard'),false);
  assert.equal(canOpenPage('Admin','dashboard'),true);
  assert.equal(canOpenPage('Admin','content'),true);
  assert.equal(canOpenPage('Member','content'),false);
  assert.equal(canOpenPage('Admin','media'),true);
  assert.equal(canOpenPage('Member','media'),false);
  assert.equal(canOpenPage('Admin','setting'),true);
});

test('Owner has access to every Page record and permanent action permission bypass',()=>{
  for(const page of pageAccess.owner)assert.equal(canOpenPage('Owner',page),true);
  assert.equal(can('anything','Owner',new Set()),true);
});

test('non-owner actions still require their own explicit action permission',()=>{
  assert.equal(can('content.create','Admin',new Set()),false);
  assert.equal(can('content.create','Admin',new Set(['content.create'])),true);
});

test('unauthenticated protected Page goes to Sign In; disallowed role is denied',()=>{
  assert.deepEqual(resolvePageAccess(false,'account','Visitor'),{page:'sign-in',redirect:'sign-in'});
  assert.deepEqual(resolvePageAccess(true,'dashboard','Member',new Set()),{page:'permission-denied',redirect:'permission-denied'});
  assert.deepEqual(resolvePageAccess(true,'dashboard','Admin',new Set()),{page:'dashboard',redirect:null});
});

test('Sign In is the public authentication exception; Sign Up remains subject to Account Page permission',()=>{
  const signIn=layoutDefinitions.find(x=>x.slug==='sign-in');
  const signUp=layoutDefinitions.find(x=>x.slug==='sign-up');
  const profile=layoutDefinitions.find(x=>x.slug==='profile');
  assert.deepEqual(resolveTargetAccess(false,'account',signIn,'Visitor'),{page:'account',redirect:null});
  assert.deepEqual(resolveTargetAccess(true,'account',signIn,'Visitor'),{page:'account',redirect:null});
  assert.deepEqual(resolveTargetAccess(false,'account',signUp,'Visitor'),{page:'sign-in',redirect:'sign-in'});
  assert.deepEqual(resolveTargetAccess(true,'account',signUp,'Visitor'),{page:'permission-denied',redirect:'permission-denied'});
  assert.deepEqual(resolveTargetAccess(false,'account',profile,'Visitor'),{page:'sign-in',redirect:'sign-in'});
  assert.deepEqual(resolveTargetAccess(true,'account',profile,'Member'),{page:'account',redirect:null});
});
