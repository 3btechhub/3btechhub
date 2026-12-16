import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,readdir} from 'node:fs/promises';

test('Photo, Video and Icon remain separate Registry entities with no generic Media table',async()=>{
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

test('Root shell follows the Root and Shell records from Notion',async()=>{
  const app=await readFile(new URL('../../src/app/root.js',import.meta.url),'utf8');
  const shellStart=app.indexOf('function shell(){');
  const shellEnd=app.indexOf('function renderShell(){',shellStart);
  const shell=app.slice(shellStart,shellEnd);
  assert.match(shell,/renderHeader/);
  assert.match(shell,/renderBody/);
  assert.match(shell,/renderFooter/);
  assert.doesNotMatch(shell,/renderLayoutNavigation|websiteTabs|root-navigation/);
  assert.match(app,/if\(page==='home-page'\)return await homePage\(\)/);
  assert.match(app,/if\(page==='media'\).*photoVideoManagementLayouts/s);
  assert.match(app,/if\(page==='notification-page'\).*notificationManagementPage/s);
  assert.doesNotMatch(app,/if\(page==='dashboard'\)|if\(page==='activity-log'\)/);
});

test('Photo and Video deletion uses their own resource permissions',async()=>{
  const app=await readFile(new URL('../../src/app/root.js',import.meta.url),'utf8');
  assert.match(app,/if\(!id\|\|!canDo\(kind\+'\.delete'\)\)/);
  assert.doesNotMatch(app,/canDo\('photo\.delete'\)&&canDo\('content\.delete'\)/);
  assert.doesNotMatch(app,/canDo\('video\.delete'\)&&canDo\('content\.delete'\)/);
});

test('Media Page renders only its placed Photo and Video components; Icon is not placed there',async()=>{
  const app=await readFile(new URL('../../src/app/root.js',import.meta.url),'utf8');
  const photoStart=app.indexOf('async function photoVideoManagementLayouts(kind=null){');
  const contentStart=app.indexOf('async function contentManagementPage(view=\'all\'){');
  const notificationStart=app.indexOf('async function notificationManagementPage(){');
  const administrationStart=app.indexOf('async function administrationPage(){');
  const settingsStart=app.indexOf('async function settingsPage(){');
  assert.ok(photoStart>=0&&notificationStart>photoStart&&contentStart>notificationStart&&administrationStart>contentStart&&settingsStart>administrationStart);
  const media=app.slice(photoStart,notificationStart);
  const content=app.slice(contentStart,administrationStart);
  assert.match(media,/kind==='photo'/);
  assert.match(media,/kind==='video'/);
  assert.match(media,/from\('photo'\)/);
  assert.match(media,/from\('video'\)/);
  assert.doesNotMatch(media,/from\('icon'\)/);
  assert.match(content,/view==='relation'/);
  assert.match(content,/galleryMediaManagementSection/);
});
