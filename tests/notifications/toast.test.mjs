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
