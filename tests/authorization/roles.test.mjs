import test from 'node:test';
import assert from 'node:assert/strict';
import {canOpenPage,can,pageAccess,resolvePageAccess} from '../../src/functions/security.js';

test('Visitor can access only public pages and error pages',()=>{
  for(const page of ['home','list','detail','sign-in','sign-up','not-found','permission-denied']) assert.equal(canOpenPage('Visitor',page),true);
  for(const page of ['profile','dashboard','content','media','notification','administration','customization','preference','setting','activities-logs']) assert.equal(canOpenPage('Visitor',page),false);
});

test('Member and Admin do not receive protected Page access from role names',()=>{
  for(const role of ['Member','Admin']){
    for(const page of ['profile','dashboard','content','media','notification','administration','customization','preference','setting','activities-logs']) assert.equal(canOpenPage(role,page),false,role+' must not implicitly open '+page);
  }
});

test('Profile and Dashboard require their exact Page Permissions',()=>{
  assert.equal(canOpenPage('Member','profile',new Set(['user.read'])),false);
  assert.equal(canOpenPage('Member','profile',new Set(['profile.read'])),true);
  assert.equal(canOpenPage('Admin','dashboard',new Set(['activity.read'])),false);
  assert.equal(canOpenPage('Admin','dashboard',new Set(['dashboard.read'])),true);
});

test('Management pages require every declared Page Permission',()=>{
  assert.equal(canOpenPage('Admin','content',new Set(['content.read'])),true);
  assert.equal(canOpenPage('Member','media',new Set(['photo.read'])),false);
  assert.equal(canOpenPage('Member','media',new Set(['photo.read','video.read'])),true);
  assert.equal(canOpenPage('Admin','notification',new Set(['notification.read'])),true);
  assert.equal(canOpenPage('Member','preference',new Set(['region.read','language.read'])),false);
  assert.equal(canOpenPage('Member','preference',new Set(['region.read','language.read','theme.read'])),true);
  assert.equal(canOpenPage('Member','administration',new Set(['user.read','role.read'])),false);
  assert.equal(canOpenPage('Member','administration',new Set(['user.read','role.read','permission.read'])),true);
});

test('Owner has full page access and permanent permission bypass',()=>{
  for(const page of pageAccess.owner) assert.equal(canOpenPage('Owner',page),true);
  assert.equal(can('anything','Owner',new Set()),true);
});

test('non-owner actions still require their own explicit action permission',()=>{
  assert.equal(can('content.create','Admin',new Set()),false);
  assert.equal(can('content.create','Admin',new Set(['content.create'])),true);
});

test('unauthenticated protected requests go to Sign In; authenticated missing permission goes to Permission Denied',()=>{
  assert.deepEqual(resolvePageAccess(false,'profile','Visitor'),{page:'sign-in',redirect:'sign-in'});
  assert.deepEqual(resolvePageAccess(true,'profile','Member',new Set()),{page:'permission-denied',redirect:'permission-denied'});
  assert.deepEqual(resolvePageAccess(true,'profile','Member',new Set(['profile.read'])),{page:'profile',redirect:null});
});
