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

test('Notion Root navigation keeps Relation, Content and Media at the correct Layout Category level',async()=>{
  const app=await readFile(new URL('../../src/app/root.js',import.meta.url),'utf8');
  const tabs=await readFile(new URL('../../src/configuration/website-tabs.js',import.meta.url),'utf8');
  const registry=await readFile(new URL('../../src/configuration/pages-layouts.js',import.meta.url),'utf8');
  assert.match(registry,/"purpose": "Management"/);
  assert.match(registry,/"parentPageIds": \[\s*"437ad32e3574813bba46dac6577d6ee5"/);
  assert.match(tabs,/\{ name: 'Relation', subTabs: \[\] \}/);
  assert.match(tabs,/\{ name: 'Content', subTabs: \['Item', 'Category'\] \}/);
  assert.match(tabs,/\{ name: 'Media', subTabs: \['Photo', 'Video', 'Icon'\] \}/);
  assert.match(app,/contentManagementPage\('relation'\)/);
  assert.match(app,/contentManagementPage\(state\.subTab==='Category'\?'category':'item'\)/);
  assert.match(app,/photoVideoManagementLayouts\(state\.subTab==='Photo'\?'photo':'video'\)/);
  assert.match(app,/state\.subTab==='Icon'\?await mediaManagementPage\(\)/);
  assert.match(app,/\$\{await notificationManagementPage\(\)\}/);
  assert.doesNotMatch(app,/if\(page==='notification'\)/);
});

test('Photo and Video deletion uses their own resource permissions',async()=>{
  const app=await readFile(new URL('../../src/app/root.js',import.meta.url),'utf8');
  assert.match(app,/if\(!id\|\|!canDo\(kind\+'\.delete'\)\)/);
  assert.doesNotMatch(app,/canDo\('photo\.delete'\)&&canDo\('content\.delete'\)/);
  assert.doesNotMatch(app,/canDo\('video\.delete'\)&&canDo\('content\.delete'\)/);
});

test('Media manages Photo, Video and Icon; Content manages Item and Category; Relation stays separate',async()=>{
  const app=await readFile(new URL('../../src/app/root.js',import.meta.url),'utf8');
  const iconStart=app.indexOf('async function mediaManagementPage(){');
  const photoStart=app.indexOf('async function photoVideoManagementLayouts(kind=null){');
  const contentStart=app.indexOf('async function contentManagementPage(view=\'all\'){');
  const administrationStart=app.indexOf('async function administrationPage(){');
  assert.ok(iconStart>=0&&photoStart>iconStart&&contentStart>photoStart&&administrationStart>contentStart);
  const icon=app.slice(iconStart,photoStart);
  const media=app.slice(photoStart,contentStart);
  const content=app.slice(contentStart,administrationStart);
  assert.match(icon,/from\('icon'\)/);
  assert.doesNotMatch(icon,/from\('photo'\)|from\('video'\)/);
  assert.match(content,/view==='relation'/);
  assert.match(content,/view==='category'/);
  assert.match(content,/view==='item'/);
  assert.match(content,/galleryMediaManagementSection/);
  assert.match(media,/kind==='photo'/);
  assert.match(media,/kind==='video'/);
});
