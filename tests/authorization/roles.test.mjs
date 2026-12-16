import test from 'node:test';
import assert from 'node:assert/strict';
import {canOpenPage,can,pageAccess,resolvePageAccess,resolveTargetAccess} from '../../src/functions/security.js';
import {pageDefinitions} from '../../src/pages/index.js';
test('Visitor can access public Page records only',()=>{for(const p of ['home','service-list','sign-in','reset-password','not-found'])assert.equal(canOpenPage('Visitor',p),true);for(const p of ['profile','notification','permission'])assert.equal(canOpenPage('Visitor',p),false);});
test('Member can access own Profile and Dashboard but not administration',()=>{assert.equal(canOpenPage('Member','profile'),true);assert.equal(canOpenPage('Member','dashboard'),true);for(const p of ['user','role','permission'])assert.equal(canOpenPage('Member',p),false);});
test('Admin manages operations but cannot manage Role or Permission policy',()=>{for(const p of ['dashboard','notification','service','product','workshop','technician','gallery','user'])assert.equal(canOpenPage('Admin',p),true,p);assert.equal(canOpenPage('Admin','role'),false);assert.equal(canOpenPage('Admin','permission'),false);});
test('Owner can access all 34 registered Pages',()=>{for(const p of pageDefinitions)assert.equal(canOpenPage('Owner',p.route),true);assert.equal(pageAccess.owner.length,34);assert.equal(can('anything','Owner',new Set()),true);});
test('non-owner actions require explicit action permission',()=>{assert.equal(can('content.create','Admin',new Set()),false);assert.equal(can('content.create','Admin',new Set(['content.create'])),true);});
test('unauthenticated protected Page redirects to Sign In; authenticated unauthorized Page is denied',()=>{assert.deepEqual(resolvePageAccess(false,'profile','Visitor'),{page:'sign-in',redirect:'sign-in'});assert.deepEqual(resolvePageAccess(true,'permission','Admin'),{page:'permission-denied',redirect:'permission-denied'});assert.deepEqual(resolvePageAccess(true,'permission','Owner'),{page:'permission',redirect:null});assert.deepEqual(resolveTargetAccess(false,'dashboard',null,'Visitor'),{page:'sign-in',redirect:'sign-in'});});

test('Role assignment uses the Owner-only Supabase RPC instead of direct table writes',async()=>{
 const root=await (await import('node:fs/promises')).readFile(new URL('../../src/app/root.js',import.meta.url),'utf8');
 assert.match(root,/state\.role!=='Owner'/);
 assert.match(root,/supabase\.rpc\('assign_user_role',\{p_user_id:userId,p_role_id:roleId\}\)/);
 assert.match(root,/type==='create-role'\|\|type==='update-role'/);
 assert.match(root,/if\(table==='role'\|\|!id\|\|!canDo\(permission\)\)/);
 assert.doesNotMatch(root,/supabase\.from\('user_role'\)\.delete\(\)/);
 assert.doesNotMatch(root,/supabase\.from\('user_role'\)\.insert\(/);
});

test('User role form cannot bypass the Owner-only role assignment guard',async()=>{
 const root=await (await import('node:fs/promises')).readFile(new URL('../../src/app/root.js',import.meta.url),'utf8');
 assert.match(root,/if\(type==='assign-user-role'\)\{\s*await assignRole\(val\('user_id'\),val\('role_id'\)\);return;/);
});
