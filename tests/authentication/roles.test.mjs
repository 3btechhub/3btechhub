import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {pageDefinitions} from '../../src/pages/index.js';
test('new accounts are created through Supabase Auth sign-up API',async()=>{const auth=await readFile(new URL('../../src/services/supabase/auth.js',import.meta.url),'utf8');assert.match(auth,/client\.auth\.signUp/);});
test('Sign In, Sign Up and Reset Password are first-class public Page routes',()=>{for(const route of ['sign-in','sign-up','reset-password']){const page=pageDefinitions.find(x=>x.route===route);assert.ok(page,route);assert.ok(page.roles.includes('Visitor'),route);}});
test('Sign Up and password reset use the registered Page forms',async()=>{const root=await readFile(new URL('../../src/app/root.js',import.meta.url),'utf8');assert.match(root,/if\(type==='sign-up'\)/);assert.match(root,/data-form="sign-up"/);assert.match(root,/if\(type==='reset-password'\)/);});
