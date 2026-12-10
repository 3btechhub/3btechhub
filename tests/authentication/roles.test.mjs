import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

test('new accounts are created through the Supabase Auth sign-up API',async()=>{
  const auth=await readFile(new URL('../../src/services/supabase/auth.js',import.meta.url),'utf8');
  assert.match(auth,/client\.auth\.signUp/);
});

test('Visitor remains a public system role and Member is a separate protected tier',async()=>{
  const security=await readFile(new URL('../../src/functions/security.js',import.meta.url),'utf8');
  const signup=await readFile(new URL('../../src/pages/sign-up/index.js',import.meta.url),'utf8');
  const profile=await readFile(new URL('../../src/pages/profile/index.js',import.meta.url),'utf8');
  assert.match(security,/visitor:publicPages/);
  assert.match(security,/member:\[\.\.\.publicPages,\.\.\.memberPages\]/);
  assert.match(signup,/access:'Visitor'/);
  assert.match(profile,/access:'Member'/);
});
