import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

test('new accounts are created through the Supabase Auth sign-up API',async()=>{
  const auth=await readFile(new URL('../../src/services/supabase/auth.js',import.meta.url),'utf8');
  assert.match(auth,/client\.auth\.signUp/);
});

test('new accounts receive protected access only through explicit permissions',async()=>{
  const security=await readFile(new URL('../../src/functions/security.js',import.meta.url),'utf8');
  const signup=await readFile(new URL('../../src/pages/sign-up/index.js',import.meta.url),'utf8');
  assert.match(security,/required\.every\(permission/);
  assert.match(signup,/access:'Visitor'/);
});
