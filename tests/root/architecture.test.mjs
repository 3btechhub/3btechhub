import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const root=await readFile(new URL('../../src/app/root.js',import.meta.url),'utf8');
const entry=await readFile(new URL('../../src/entry.html',import.meta.url),'utf8');
test('Root mounts without a loading splash',()=>{assert.match(entry,/<div id="app" aria-live="polite"><\/div>/);assert.doesNotMatch(entry,/boot-screen|brand-mark|3B TECH HUB<\/p>/);assert.match(root,/renderBody\(''\)/);});
test('Homepage follows the confirmed Notion section sequence',()=>{const a=root.indexOf('async function homepagePage(){'),b=root.indexOf('async function catalogPage(',a),home=root.slice(a,b);const order=['What We Do','Related Products','Our Services','Our Products','Workshops','Technicians','Contacts','Gallery'];let prev=-1;for(const label of order){const i=home.indexOf(label);assert.ok(i>prev,label);prev=i;}assert.match(home,/renderIntroViewer/);});
test('Permission Denied is a state and is not part of the Page registry',()=>{assert.match(root,/state\.route=\{page:'permission-denied',path:'permission-denied'\}/);assert.match(root,/pageContentFor\('permission-denied'\)/);assert.match(root,/const deniedUrl=currentBase\(\)\+'permission-denied'/);});
test('Root has only persistent Header, Body and Footer regions',()=>{const a=root.indexOf('function shell(){'),b=root.indexOf('function renderShell(){',a),shell=root.slice(a,b);assert.ok(shell.includes('renderHeader'));assert.ok(shell.includes('renderBody'));assert.ok(shell.includes('renderFooter'));assert.ok(shell.indexOf('renderHeader')<shell.indexOf('renderBody'));assert.ok(shell.indexOf('renderBody')<shell.indexOf('renderFooter'));assert.doesNotMatch(shell,/renderLayoutNavigation|root-navigation|category-tabs|websiteTabs/);});
test('Header follows Website Title, Page Title, Website Title sequence',async()=>{const h=await readFile(new URL('../../src/layouts/header/index.js',import.meta.url),'utf8');const a=h.indexOf('header-website-title'),b=h.indexOf('header-page-title'),c=h.indexOf('header-website-title-final');assert.ok(a>=0&&b>a&&c>b);assert.match(h,/data-action="notifications"/);assert.match(root,/websiteTitle:state\.settings\?\.title/);});
test('Footer contains Copyright and Navigation Icon only; Home/Profile are in floating menu',async()=>{const f=await readFile(new URL('../../src/layouts/footer/index.js',import.meta.url),'utf8'),n=await readFile(new URL('../../src/layouts/navigation/index.js',import.meta.url),'utf8');assert.match(f,/footer-copyright/);assert.match(f,/data-action="navigation"/);assert.doesNotMatch(f,/data-action="back-home"|data-action="account"/);assert.match(n,/data-route=/);assert.match(root,/renderNavigationMenu\(\{items:/);});
test('Notification control is rendered for logged-out and logged-in states',()=>{assert.match(root,/data-action="notifications"/);assert.match(root,/loadNotificationActivities/);});
test('Access Denied shows denied state instead of silently returning to Home',()=>{assert.match(root,/if\(!wasAccessDenied\)notify\(t\('denied'\)\)/);assert.match(root,/state\.route=\{page:'permission-denied',path:'permission-denied'\}/);});

test('Gallery is the management surface for Photo and Video; public Gallery Grid only displays selected Gallery content',()=>{
 assert.match(root,/if\(page==='gallery'\)return await photoVideoManagementLayouts\(\)\+await contentManagementPage\('all'\)/);
 assert.match(root,/if\(page==='gallery-grid'\)return await catalogPage\('gallery','Gallery Grid','gallery-detail'\)/);
 assert.match(root,/if\(moduleSlug==='gallery'\)/);
});
test('Operational content Pages have module-scoped management and item-specific detail routes',()=>{
 assert.match(root,/catalogManagementPage\(page,pageLabel\(page\)\)/);
 assert.match(root,/data-form="create-module-content"/);
 assert.ok(root.includes("itemCard(item,destination+'/'+item.slug)"));
});
