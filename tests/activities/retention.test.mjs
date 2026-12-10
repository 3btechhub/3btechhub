import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

test('activity history uses the shared activity records for dashboard and logs',async()=>{
  const app=await readFile(new URL('../../src/app/root.js',import.meta.url),'utf8');
  const activity=await readFile(new URL('../../src/functions/activities/index.js',import.meta.url),'utf8');
  assert.match(app,/recentActivities\(supabase/);
  assert.match(activity,/from\('activity'\)/);
  assert.match(activity,/created_at/);
});
