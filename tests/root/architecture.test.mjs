import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

const root=await readFile(new URL('../../src/app/root.js',import.meta.url),'utf8');
const entry=await readFile(new URL('../../src/entry.html',import.meta.url),'utf8');

test('the permanent Root mounts without a static splash screen',()=>{
  assert.match(entry,/<div id="app" aria-live="polite"><\/div>/);
  assert.doesNotMatch(entry,/boot-screen|brand-mark|3B TECH HUB<\/p>/);
});

test('Dashboard contains only Health Status and Recent Activities sections',()=>{
  const start=root.indexOf('async function dashboardPage(){');
  const end=root.indexOf('async function contentManagementPage(){',start);
  assert.ok(start>=0&&end>start);
  const dashboard=root.slice(start,end);
  assert.match(dashboard,/dashboardHealth/);
  assert.match(dashboard,/recentActivities/);
  assert.doesNotMatch(dashboard,/modules\.count|content\.count|renderDashboardCard|\bt\('content'\)/);
});

test('Permission Denied offers Home and a validated previously authorized route',()=>{
  const start=root.indexOf('function pageContentFor(page){');
  const end=root.indexOf('async function dashboardPage(){',start);
  const page=root.slice(start,end);
  assert.match(page,/lastAuthorizedRouteKey/);
  assert.match(page,/normalizeInternalRoute/);
  assert.match(page,/canOpenPage/);
  assert.match(page,/data-action="back-home"/);
  assert.match(page,/data-route=/);
});

test('navigation shows only valid pages approved for the current account',()=>{
  assert.match(root,/const availableLinks=\[\.\.\.links\]/);
  assert.doesNotMatch(root,/list\/\$\{attr\(m\.slug\)\}|detail\/\$\{attr\(x\.slug\)\}/);
  assert.match(root,/\(!state\.user\|\|!\['sign-in','sign-up'\]\.includes\(p\)\)/);
  assert.match(root,/const navigationLinks=\[\.\.\.configuredNavigationLinks,\.\.\.availableLinks\.filter/);
});

test('default logo alternates between 3 and B without random selection',()=>{
  assert.match(root,/state\.logoStep=state\.logoStep==='3'\?'B':'3'/);
  assert.doesNotMatch(root,/Math\.random\(\)/);
});


test('Root header keeps Brand Title and Page Title as separate context items',async()=>{
  const header=await readFile(new URL('../../src/layouts/header/index.js',import.meta.url),'utf8');
  assert.match(header,/id=\\"header-brand-title\\"/);
  assert.match(header,/id=\\"header-page-title\\"/);
  assert.match(root,/renderHeader\\(\\{brandTitle,pageTitle:state\\.pageTitle/);
  assert.match(root,/page:'not-found',path:state\\.route\\.path/);
  assert.doesNotMatch(root,/page:'error'/);
});
