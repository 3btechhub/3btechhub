import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {pageDefinitions} from '../../src/pages/index.js';

test('new accounts are created through the Supabase Auth sign-up API',async()=>{
  const auth=await readFile(new URL('../../src/services/supabase/auth.js',import.meta.url),'utf8');
  assert.match(auth,/client\.auth\.signUp/);
});

test('Account authentication screens are internal layouts, not public Page records',async()=>{
  const signup=await readFile(new URL('../../src/layouts/sign-up/index.js',import.meta.url),'utf8');
  assert.match(signup,/slug:'sign-up'/);
  assert.match(signup,/codeName:'layout-sign-up'/);
  assert.ok(!pageDefinitions.some(page=>page.route==='sign-up'));
  assert.ok(!pageDefinitions.some(page=>page.route==='sign-in'));
});
