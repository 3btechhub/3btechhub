import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
test('activity log retention is scheduled for 30 days',async()=>{const sql=await readFile(new URL('../../supabase/migrations/20261210151149_schedule_activity_log_30_day_retention.sql',import.meta.url),'utf8');assert.match(sql,/cleanup-activity-logs/);assert.match(sql,/0 3 \* \* \*/);assert.match(sql,/interval '30 days'/);});