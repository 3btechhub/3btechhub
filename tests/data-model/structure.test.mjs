import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,readdir} from 'node:fs/promises';

test('Photo, Video and Icon remain separate entities with no generic Media table',async()=>{
  const app=await readFile(new URL('../../src/app/root.js',import.meta.url),'utf8');
  assert.match(app,/from\('photo'\)/);
  assert.match(app,/from\('video'\)/);
  assert.match(app,/from\('icon'\)/);
  assert.doesNotMatch(app,/from\('media'\)/);
});

test('Content Map field uses the approved map_url name',async()=>{
  const app=await readFile(new URL('../../src/app/root.js',import.meta.url),'utf8');
  assert.match(app,/map_url/);
  assert.doesNotMatch(app,/\bmap:\s*val\(/);
});

test('repository does not retain Supabase migration files',async()=>{
  await assert.rejects(readdir(new URL('../../supabase/migrations/',import.meta.url)));
});

test('Photo and Video deletion uses their own resource permissions',async()=>{
  const app=await readFile(new URL('../../src/app/root.js',import.meta.url),'utf8');
  assert.match(app,/if\(!id\|\|!canDo\(kind\+'\.delete'\)\)/);
  assert.doesNotMatch(app,/canDo\('photo\.delete'\)&&canDo\('content\.delete'\)/);
  assert.doesNotMatch(app,/canDo\('video\.delete'\)&&canDo\('content\.delete'\)/);
});
