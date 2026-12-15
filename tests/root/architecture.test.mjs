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
  const end=root.indexOf('async function contentManagementPage(view=\'all\'){',start);
  assert.ok(start>=0&&end>start);
  const dashboard=root.slice(start,end);
  assert.match(dashboard,/dashboardHealth/);
  assert.match(dashboard,/recentActivities/);
  assert.doesNotMatch(dashboard,/modules\.count|content\.count|renderDashboardCard|\\bt\\('content'\\)/);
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

test('Root is composed of the persistent Header, Body and Footer only',()=>{
  const shellStart=root.indexOf('function shell(){');
  const shellEnd=root.indexOf('function renderShell(){',shellStart);
  const shell=root.slice(shellStart,shellEnd);
  assert.ok(shell.includes('renderHeader'));
  assert.ok(shell.includes('renderBody'));
  assert.ok(shell.includes('renderFooter'));
  assert.ok(shell.indexOf('renderHeader')<shell.indexOf('renderBody'));
  assert.ok(shell.indexOf('renderBody')<shell.indexOf('renderFooter'));
  assert.doesNotMatch(shell,/renderLayoutNavigation|root-navigation|category-tabs|websiteTabs/);
});

test('default logo alternates between 3 and B without random selection',()=>{
  assert.match(root,/state\.logoStep=state\.logoStep==='3'\?'B':'3'/);
  assert.doesNotMatch(root,/Math\.random\(\)/);
});

test('Root header renders only Brand Logo, Page Title and Notification icon',async()=>{
  const header=await readFile(new URL('../../src/layouts/header/index.js',import.meta.url),'utf8');
  assert.match(header,/logo-mark/);
  assert.match(header,/header-page-title/);
  assert.match(header,/data-action="notifications"/);
  assert.doesNotMatch(header,/brand-title|header-brand-title/);
  assert.ok(root.includes('renderHeader({pageTitle:state.pageTitle'));
  assert.doesNotMatch(root,/brandTitle,pageTitle/);
});

test('Root Footer exposes its own Home, Account and Navigation controls',async()=>{
  const footer=await readFile(new URL('../../src/layouts/footer/index.js',import.meta.url),'utf8');
  assert.match(footer,/data-action="back-home"/);
  assert.match(footer,/data-action="account"/);
  assert.match(footer,/data-action="navigation"/);
  assert.match(footer,/Navigation Menu/);
  assert.match(root,/if\(action==='account'\)/);
  assert.match(root,/if\(action==='navigation'\)/);
});

test('Permission Denied returns to the last authorized Page and displays a toast',()=>{
  assert.match(root,/const previousPath=normalizeInternalRoute\(sessionStorage\.getItem\(lastAuthorizedRouteKey\)\|\|'home',pageNames\)\|\|'home'/);
  assert.match(root,/const safePath=previousAccess\.redirect\?'home':previousPath/);
  assert.match(root,/history\.replaceState\(\{\},'',safeUrl\)/);
  assert.match(root,/if\(!wasAccessDenied\)notify\(t\('denied'\)\)/);
  assert.doesNotMatch(root,/state\.route=\{page:'permission-denied',path:'permission-denied'\}/);
});
