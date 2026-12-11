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

test('Media resources are independent of Content and only managed on Media page',async()=>{
  const app=await readFile(new URL('../../src/app/root.js',import.meta.url),'utf8');
  const contentStart=app.indexOf('async function contentManagementPage(){');
  const mediaStart=app.indexOf('async function mediaManagementPage(){');
  const detailStart=app.indexOf("if(page==='detail')");
  const pageEnd=app.indexOf('async function administrationPage()',contentStart);
  assert.ok(contentStart>=0&&mediaStart>=0&&detailStart>=0&&pageEnd>contentStart);
  const content=app.slice(contentStart,pageEnd);
  assert.doesNotMatch(content,/from\('photo'\)|from\('video'\)|data-form="create-photo"|data-form="create-video"/);
  assert.match(app,/from\('gallery_media'\)/);
  assert.match(app,/if\(page==='media'\)return await mediaManagementPage\(\)/);
  assert.match(app,/if\(page==='notification'\)return await notificationManagementPage\(\)/);
});

test('Photo and Video deletion uses their own resource permissions',async()=>{
  const app=await readFile(new URL('../../src/app/root.js',import.meta.url),'utf8');
  assert.match(app,/if\(!id\|\|!canDo\(kind\+'\.delete'\)\)/);
  assert.doesNotMatch(app,/canDo\('photo\.delete'\)&&canDo\('content\.delete'\)/);
  assert.doesNotMatch(app,/canDo\('video\.delete'\)&&canDo\('content\.delete'\)/);
});

test('Gallery selects Media from Content management while Media page only manages Photo and Video',async()=>{
  const app=await readFile(new URL('../../src/app/root.js',import.meta.url),'utf8');
  const galleryStart=app.indexOf('async function galleryMediaManagementSection');
  const contentStart=app.indexOf('async function contentManagementPage');
  const mediaStart=app.indexOf('async function mediaManagementPage');
  const notificationStart=app.indexOf('async function notificationManagementPage');
  assert.ok(mediaStart>=0&&notificationStart>mediaStart&&galleryStart>notificationStart&&contentStart>galleryStart);
  const gallery=app.slice(galleryStart,contentStart);
  const media=app.slice(mediaStart,notificationStart);
  assert.match(gallery,/gallery-media-relation/);
  assert.match(gallery,/from\('gallery_media'\)/);
  assert.doesNotMatch(media,/gallery_media|galleryMedia|gallery-media-relation/);
  assert.match(media,/data-form="create-photo"/);
  assert.match(media,/data-form="create-video"/);
});
