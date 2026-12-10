import test from 'node:test';
import assert from 'node:assert/strict';
import {pageDefinitions,pageNames} from '../../src/pages/index.js';
test('all Notion-defined routes are registered once',()=>{assert.equal(new Set(pageNames).size,pageNames.length);for(const route of ['home','list','detail','sign-in','sign-up','profile','dashboard','content','administration','customization','preference','setting','activities-logs'])assert.ok(pageNames.includes(route));});
test('only the defined role tiers are used for page access',()=>{assert.deepEqual([...new Set(pageDefinitions.map(p=>p.access))].sort(),['Admin','Member','Owner','Visitor'].sort());});