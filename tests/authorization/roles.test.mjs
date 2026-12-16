import test from 'node:test';
import assert from 'node:assert/strict';
import {canOpenPage,can,pageAccess,resolvePageAccess,resolveTargetAccess} from '../../src/functions/security.js';
import {pageDefinitions,registryRecords} from '../../src/pages/index.js';

test('Visitor access is limited to explicit public Page records',()=>{
  for(const page of ['home-page','sign-in','sign-up'])assert.equal(canOpenPage('Visitor',page),true);
  assert.equal(canOpenPage('Visitor','about-page'),false);
  assert.equal(canOpenPage('Visitor','access-denied'),true);
  assert.equal(canOpenPage('Visitor','not-found'),true);
});

test('unspecified Page permissions deny Admin and Member access by default',()=>{
  assert.equal(canOpenPage('Member','about-page'),false);
  assert.equal(canOpenPage('Admin','about-page'),false);
  assert.equal(canOpenPage('Owner','about-page'),true);
});

test('Owner can access every Page record',()=>{
  for(const page of pageAccess.owner)assert.equal(canOpenPage('Owner',page),true);
  assert.equal(can('anything','Owner',new Set()),true);
});

test('non-owner actions require explicit action permissions',()=>{
  assert.equal(can('content.create','Admin',new Set()),false);
  assert.equal(can('content.create','Admin',new Set(['content.create'])),true);
});

test('protected Page redirects unauthenticated visitors to Sign In and denied users to Access Denied',()=>{
  assert.deepEqual(resolvePageAccess(false,'about-page','Visitor'),{page:'sign-in',redirect:'sign-in'});
  assert.deepEqual(resolvePageAccess(true,'about-page','Member'),{page:'access-denied',redirect:'access-denied'});
  assert.deepEqual(resolvePageAccess(true,'about-page','Owner'),{page:'about-page',redirect:null});
  assert.deepEqual(resolveTargetAccess(false,'home-page',null,'Visitor'),{page:'home-page',redirect:null});
});

test('role model remains exactly Owner, Admin, Member and Visitor',()=>{
  assert.deepEqual(registryRecords.filter(record=>['Owner','Admin','Member','Visitor'].includes(record.name)).map(record=>record.name).sort(),['Admin','Member','Owner','Visitor']);
  assert.ok(pageDefinitions.every(page=>!('permissions' in page) || page.permissions.length===0));
});
