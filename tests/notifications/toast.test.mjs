import test from 'node:test';
import assert from 'node:assert/strict';
import {renderNotificationToast} from '../../src/components/notifications/toast.js';

test('Notification Toast is an independent accessible component',()=>{
  const toast=renderNotificationToast({message:'Saved',escapeText:value=>value});
  assert.match(toast,/role="status"/);
  assert.match(toast,/aria-live="polite"/);
  assert.match(toast,/Saved/);
});

test('Notification Toast does not render when there is no message',()=>{
  assert.equal(renderNotificationToast({message:null,escapeText:value=>value}),'');
});

import {renderNotificationList} from '../../src/components/notifications/index.js';

test('Notification List shows only supplied eligible notification title and message',()=>{
  const html=renderNotificationList({notifications:[{title:'Service update',message:'New service hours',sent_at:'2026-12-11T00:00:00Z'}],title:'Notifications',escapeText:value=>value,language:'en'});
  assert.match(html,/Service update/);
  assert.match(html,/New service hours/);
  assert.match(html,/notification-panel/);
});

test('Notification List stays hidden when no eligible notification exists',()=>{
  assert.equal(renderNotificationList({notifications:[],title:'Notifications',escapeText:value=>value,language:'en'}),'');
});

import {readFile} from 'node:fs/promises';
const rootSource=await readFile(new URL('../../src/app/root.js',import.meta.url),'utf8');
const headerSource=await readFile(new URL('../../src/layouts/header/index.js',import.meta.url),'utf8');

test('Notification management targets Roles and Regions and preserves Draft and Sent history',()=>{
  assert.match(rootSource,/target_roles/);
  assert.match(rootSource,/target_regions/);
  assert.match(rootSource,/notification\.create/);
  assert.match(rootSource,/notification\.send/);
  assert.match(rootSource,/status:'draft'/);
  assert.doesNotMatch(rootSource,/notification\.delete|delete-notification/);
});

test('Header Notification control is rendered without an account-state condition',()=>{
  assert.match(headerSource,/data-action="notifications"/);
  assert.doesNotMatch(headerSource,/state\.user|authenticated/);
});
