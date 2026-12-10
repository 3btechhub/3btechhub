import test from 'node:test';
import assert from 'node:assert/strict';
import {canOpenPage,can,pageAccess} from '../../src/functions/security.js';
test('Visitor sees only public routes',()=>{for(const page of ['home','list','detail','sign-in','sign-up']) assert.equal(canOpenPage('Visitor',page),true);for(const page of ['profile','dashboard','content','administration','customization','setting']) assert.equal(canOpenPage('Visitor',page),false);});
test('Member can access Profile but not management pages',()=>{assert.equal(canOpenPage('Member','profile'),true);assert.equal(canOpenPage('Member','content'),false);});
test('Admin has access to Content only among management pages',()=>{assert.equal(canOpenPage('Admin','content'),true);assert.equal(canOpenPage('Admin','dashboard'),false);assert.equal(canOpenPage('Admin','administration'),false);});
test('Owner has full page access and permanent permission bypass',()=>{for(const page of pageAccess.owner) assert.equal(canOpenPage('Owner',page),true);assert.equal(can('anything','Owner',new Set()),true);});
test('non-owner requires explicit permission',()=>{assert.equal(can('content.create','Admin',new Set()),false);assert.equal(can('content.read','Admin',new Set(['content.read'])),true);});
test('Activity Logs requires explicit activity.read for non-owners',()=>{assert.equal(canOpenPage('Admin','activities-logs'),false);assert.equal(canOpenPage('Admin','activities-logs',new Set(['activity.read'])),true);assert.equal(canOpenPage('Member','activities-logs',new Set(['activity.read'])),true);});

test('Management pages open only when every page read permission is granted',()=>{
  assert.equal(canOpenPage('Admin','preference',new Set(['region.read'])),false);
  assert.equal(canOpenPage('Admin','preference',new Set(['region.read','language.read','theme.read'])),true);
  assert.equal(canOpenPage('Member','content',new Set(['content.read'])),true);
  assert.equal(canOpenPage('Member','administration',new Set(['user.read','role.read'])),false);
  assert.equal(canOpenPage('Member','administration',new Set(['user.read','role.read','permission.read'])),true);
  assert.equal(canOpenPage('Visitor','preference',new Set(['region.read','language.read','theme.read'])),false);
});
