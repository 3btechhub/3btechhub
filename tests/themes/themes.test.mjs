import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
test('Classic, Modern and Future theme variables are seeded separately',async()=>{const sql=await readFile(new URL('../../supabase/migrations/20261210150716_seed_notion_theme_variables_and_owner.sql',import.meta.url),'utf8');for(const theme of ['classic','modern','future'])assert.ok(sql.includes("where code='"+theme+"'"));assert.equal((sql.match(/update public\.theme set variables=/g)||[]).length,3);});