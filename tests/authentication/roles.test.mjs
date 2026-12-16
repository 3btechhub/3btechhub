import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {pageDefinitions} from '../../src/pages/index.js';

test('new accounts are created through the Supabase Auth sign-up API',async()=>{
  const auth=await readFile(new URL('../../src/services/supabase/auth.js',import.meta.url),'utf8');
  assert.match(auth,/client\.auth\.signUp/);
});

test('Sign In and Sign Up are Registry Page records, not invented Layout routes',()=>{
  assert.ok(pageDefinitions.some(page=>page.name==='Sign In' && page.route==='sign-in'));
  assert.ok(pageDefinitions.some(page=>page.name==='Sign Up' && page.route==='sign-up'));
});
