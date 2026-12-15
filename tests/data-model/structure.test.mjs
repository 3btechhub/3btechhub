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

test('Notion Parent hierarchy places Icon in Media, Photo and Video in Content, and Notification in Setting',async()=>{
  const app=await readFile(new URL('../../src/app/root.js',import.meta.url),'utf8');
  const registry=await readFile(new URL('../../src/configuration/pages-layouts.js',import.meta.url),'utf8');
  assert.match(registry,/"purpose": "Management"/);
  assert.match(registry,/"parentPageIds": \[\s*"437ad32e3574813bba46dac6577d6ee5"/);
  assert.match(app,/if\(page==='media'&&\(!layout\|\|layout==='icon'\)\)return await mediaManagementPage\(\)/);
  assert.match(app,/if\(page==='content'&&\['relation','item','catagory','photo','video'\]\.includes\(layout\)\)return await contentManagementPage\(\)/);
  assert.match(app,/const mediaLayouts=await photoVideoManagementLayouts\(\)/);
  assert.match(app,/\$\{await notificationManagementPage\(\)\}/);
  assert.doesNotMatch(app,/if\(page==='notification'\)/);
});

test('Photo and Video deletion uses their own resource permissions',async()=>{
  const app=await readFile(new URL('../../src/app/root.js',import.meta.url),'utf8');
  assert.match(app,/if\(!id\|\|!canDo\(kind\+'\.delete'\)\)/);
  assert.doesNotMatch(app,/canDo\('photo\.delete'\)&&canDo\('content\.delete'\)/);
  assert.doesNotMatch(app,/canDo\('video\.delete'\)&&canDo\('content\.delete'\)/);
});

test('Media manages Icon; Content manages Photo and Video',async()=>{
  const app=await readFile(new URL('../../src/app/root.js',import.meta.url),'utf8');
  const iconStart=app.indexOf('async function mediaManagementPage(){');
  const photoStart=app.indexOf('async function photoVideoManagementLayouts(){');
  const contentStart=app.indexOf('async function contentManagementPage(){');
  const administrationStart=app.indexOf('async function administrationPage(){');
  assert.ok(iconStart>=0&&photoStart>iconStart&&contentStart>photoStart&&administrationStart>contentStart);
  const icon=app.slice(iconStart,photoStart);
  const content=app.slice(contentStart,administrationStart);
  assert.match(icon,/from\('icon'\)/);
  assert.doesNotMatch(icon,/from\('photo'\)|from\('video'\)/);
  assert.match(content,/photoVideoManagementLayouts/);
  assert.match(content,/galleryMediaManagementSection/);
});
