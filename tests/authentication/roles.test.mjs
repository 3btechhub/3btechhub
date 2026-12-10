import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

test('new accounts are created through Supabase Auth',async()=>{
  const app=await readFile(new URL('../../src/app/root.js',import.meta.url),'utf8');
  assert.match(app,/supabase\.auth\.signUp/);
});

test('Visitor remains a public system role and Member is a separate protected tier',async()=>{
  const security=await readFile(new URL('../../src/functions/security.js',import.meta.url),'utf8');
  const pages=await readFile(new URL('../../src/pages/index.js',import.meta.url),'utf8');
  assert.match(security,/visitor:publicPages/);
  assert.match(security,/member:\[\.\.\.publicPages,\.\.\.memberPages\]/);
  assert.match(pages,/route:'sign-up',access:'Visitor'/);
  assert.match(pages,/route:'profile',access:'Member'/);
});
