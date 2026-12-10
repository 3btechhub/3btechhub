import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
test('new Auth users receive the Member role through the database trigger',async()=>{
  const sql=await readFile(new URL('../../supabase/migrations/20261210144943_rebuild_3b_tech_hub_from_notion_structure.sql',import.meta.url),'utf8');
  assert.match(sql,/create or replace function private\.handle_new_user/);
  assert.match(sql,/where name='Member'/);
  assert.match(sql,/insert into public\.user_role/);
  assert.match(sql,/create trigger on_auth_user_created after insert on auth\.users/);
});
test('Visitor is a public role and is not the default signup role',async()=>{
  const sql=await readFile(new URL('../../supabase/migrations/20261210144943_rebuild_3b_tech_hub_from_notion_structure.sql',import.meta.url),'utf8');
  assert.match(sql,/values\('Owner',true\),\('Admin',false\),\('Member',false\),\('Visitor',true\)/);
});
