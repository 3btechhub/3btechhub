import test from 'node:test';
import assert from 'node:assert/strict';
import {messages} from '../../src/locales/i18n.js';

test('English, Bengali and Arabic interface dictionaries have identical keys',()=>{
  const expected=Object.keys(messages.en).sort();
  assert.deepEqual(Object.keys(messages.bn).sort(),expected);
  assert.deepEqual(Object.keys(messages.ar).sort(),expected);
});
