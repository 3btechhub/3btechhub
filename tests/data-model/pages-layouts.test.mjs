import test from 'node:test';
import assert from 'node:assert/strict';
import {pagesAndLayouts,pageRecords,layoutRecords,componentRecords,rootRecordId} from '../../src/configuration/pages-layouts.js';
import {pageDefinitions,pageNames} from '../../src/pages/index.js';
import {canOpenPage} from '../../src/functions/security.js';
const approvedNames=['Activity Log','Brand','Color','Contact','Dashboard','Gallery','Gallery Detail','Gallery Grid','Home','Language','Navigation','Notification','Permission','Product','Product Detail','Product List','Profile','Region','Relation','Reset Password','Role','Service','Service Detail','Service List','Sign In','Sign Up','Technician','Technician Detail','Technician List','Theme','User','Workshop','Workshop Detail','Workshop List'];
test('Notion Registry exposes exactly 34 approved Pages and all Layout/Component records',()=>{
 assert.equal(pageRecords.length,34);assert.equal(layoutRecords.length,40);assert.equal(componentRecords.length,71);assert.equal(pagesAndLayouts.length,74);assert.equal(new Set(pagesAndLayouts.map(x=>x.pageId)).size,74);assert.ok(rootRecordId);assert.deepEqual(pageRecords.map(x=>x.name).sort(),approvedNames);
});
test('Page routes are generated from Name and unique',()=>{
 assert.equal(pageDefinitions.length,34);assert.equal(new Set(pageNames).size,34);assert.deepEqual(pageNames,[...pageNames].sort());for(const p of ['home','sign-in','sign-up','reset-password'])assert.ok(pageNames.includes(p));for(const p of ['account','media','administration'])assert.ok(!pageNames.includes(p));
});
test('Home is the only homepage entry and uses Landing Page Layout',()=>{
 const home=pageDefinitions.find(x=>x.route==='home');assert.ok(home);assert.ok(home.layouts.some(x=>x.name==='Landing Page Layout'));assert.ok(home.roles.includes('Visitor'));
});
test('public, member, admin and owner access follows the current Notion policy map',()=>{
 assert.equal(canOpenPage('Visitor','home'),true);assert.equal(canOpenPage('Visitor','service-list'),true);assert.equal(canOpenPage('Visitor','sign-in'),true);assert.equal(canOpenPage('Visitor','profile'),false);assert.equal(canOpenPage('Member','profile'),true);assert.equal(canOpenPage('Member','dashboard'),true);assert.equal(canOpenPage('Admin','notification'),true);assert.equal(canOpenPage('Admin','permission'),false);assert.equal(canOpenPage('Owner','permission'),true);
});
test('Registry records preserve Notion identity and Root parent relationships',()=>{
 assert.ok(pagesAndLayouts.every(x=>x.pageId&&x.name&&x.slug));assert.ok(pageRecords.every(x=>x.parentPageIds.includes(rootRecordId)));assert.ok(componentRecords.every(x=>x.pageId&&x.name&&x.type));
});

test('Page to Layout to Component hierarchy follows the Home Placement order',()=>{
 const home=pageDefinitions.find(page=>page.route==='home');
 const landing=home.layouts.find(layout=>layout.name==='Landing Page Layout');
 assert.ok(landing);
 assert.deepEqual(landing.components.map(component=>component.name),['Intro','What We Do','Related Products','Our Services','Our Products','Workshops','Technicians','Contacts','Gallery']);
});
