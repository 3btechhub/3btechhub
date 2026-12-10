import test from 'node:test';
import assert from 'node:assert/strict';
import {pageDefinitions,pageNames} from '../../src/pages/index.js';
test('all Notion-defined routes are registered once',()=>{assert.equal(new Set(pageNames).size,pageNames.length);for(const route of ['home','list','detail','sign-in','sign-up','profile','dashboard','content','administration','customization','preference','setting','activities-logs'])assert.ok(pageNames.includes(route));});
test('only the defined role tiers are used for page access',()=>{assert.deepEqual([...new Set(pageDefinitions.map(p=>p.access))].sort(),['Admin','Member','Owner','Visitor'].sort());});
import {normalizeInternalRoute} from '../../src/functions/routing.js';
test('protected destination can be safely restored after sign in',()=>{
  const allowed=['home','list','detail','profile','dashboard','content','sign-in','sign-up'];
  assert.equal(normalizeInternalRoute('dashboard',allowed),'dashboard');
  assert.equal(normalizeInternalRoute('list/television',allowed),'list/television');
  assert.equal(normalizeInternalRoute('detail/led-tv',allowed),'detail/led-tv');
});
test('pending destination rejects external, unknown and malformed routes',()=>{
  const allowed=['home','list','detail','profile','dashboard','content','sign-in','sign-up'];
  for(const path of ['https://evil.example','//evil.example','unknown','dashboard/extra','detail/a/b','../dashboard','sign-in','sign-up','dashboard?next=evil'])assert.equal(normalizeInternalRoute(path,allowed),'');
});
