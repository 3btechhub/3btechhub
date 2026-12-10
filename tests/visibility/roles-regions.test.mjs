import test from 'node:test';
import assert from 'node:assert/strict';
import {normalizeVisibility} from '../../src/functions/visibility/index.js';
test('Global Region and Owner Role are always included',()=>{const value=normalizeVisibility(['BD','SA'],['Visitor','Member']);assert.deepEqual(value.allowed_regions,['GLOBAL','BD','SA']);assert.deepEqual(value.allowed_roles,['Owner','Visitor','Member']);});
test('Visitor selection is optional and therefore controls public visibility',()=>{const value=normalizeVisibility(['BD'],['Member']);assert.deepEqual(value.allowed_roles,['Owner','Member']);assert.equal(value.allowed_roles.includes('Visitor'),false);});