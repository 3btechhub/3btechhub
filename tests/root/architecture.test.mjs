import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

const root=await readFile(new URL('../../src/app/root.js',import.meta.url),'utf8');
const entry=await readFile(new URL('../../src/entry.html',import.meta.url),'utf8');

test('the permanent Root mounts without a static splash screen',()=>{
  assert.match(entry,/<div id="app" aria-live="polite"><\/div>/);
  assert.doesNotMatch(entry,/boot-screen|brand-mark|3B TECH HUB<\/p>/);
});

test('Access Denied offers the last authorized Page only when the route is valid',()=>{
  const start=root.indexOf('function pageContentFor(page){');
  const end=root.indexOf('async function dashboardPage(){',start);
  const page=root.slice(start,end);
  assert.match(page,/lastAuthorizedRouteKey/);
  assert.match(page,/normalizeInternalRoute/);
  assert.match(page,/canOpenPage/);
  assert.match(page,/data-action="back-home"/);
  assert.match(page,/data-route=/);
});

test('Root is composed of persistent Header, Body and Footer regions',()=>{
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

test('Root Header preserves the registered title sequence and Notification icon',async()=>{
  const header=await readFile(new URL('../../src/layouts/header/index.js',import.meta.url),'utf8');
  assert.match(header,/logo-mark/);
  assert.match(header,/header-page-title/);
  assert.match(header,/data-action="notifications"/);
  assert.ok(root.includes('renderHeader({pageTitle:state.pageTitle'));
});

test('Root Footer contains Copyright Text and Navigation Icon only',async()=>{
  const footer=await readFile(new URL('../../src/layouts/footer/index.js',import.meta.url),'utf8');
  const footerOnly=footer.slice(footer.indexOf('export function renderFooter'),footer.indexOf('export function renderNavigationMenu'));
  const menuOnly=footer.slice(footer.indexOf('export function renderNavigationMenu'));
  assert.match(footerOnly,/copyright-text/);
  assert.match(footerOnly,/data-action="navigation"/);
  assert.doesNotMatch(footerOnly,/data-action="back-home"|data-action="account"/);
  assert.match(menuOnly,/Navigation Menu/);
  assert.match(menuOnly,/data-route="home"/);
  assert.match(menuOnly,/data-action="account"/);
  assert.match(root,/if\(action==='account'\)/);
  assert.match(root,/if\(action==='navigation'\)/);
});

test('Access Denied fallback returns to Root, not to an unapproved Page',()=>{
  assert.match(root,/const previousPath=normalizeInternalRoute\(sessionStorage\.getItem\(lastAuthorizedRouteKey\)\|\|'',pageNames\)\|\|''/);
  assert.match(root,/const safePath=previousAccess\.redirect\?'':previousPath/);
  assert.match(root,/history\.replaceState\(\{\},'',safeUrl\)/);
  assert.match(root,/if\(!wasAccessDenied\)notify\(t\('denied'\)\)/);
});
