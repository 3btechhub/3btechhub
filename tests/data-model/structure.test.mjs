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

test('Root shell follows the Root & Shell records from Notion',async()=>{
  const app=await readFile(new URL('../../src/app/root.js',import.meta.url),'utf8');
  const shellStart=app.indexOf('function shell(){');
  const shellEnd=app.indexOf('function renderShell(){',shellStart);
  const shell=app.slice(shellStart,shellEnd);
  assert.match(shell,/renderHeader/);
  assert.match(shell,/renderBody/);
  assert.match(shell,/renderFooter/);
  assert.doesNotMatch(shell,/renderLayoutNavigation|websiteTabs|root-navigation/);
  assert.match(app,/if\(page==='dashboard'\)return await dashboardPage\(\)/);
  assert.match(app,/if\(page==='activity-log'\)return await activitiesPage\(\)/);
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
