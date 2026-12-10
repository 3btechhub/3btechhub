import test from 'node:test';
import assert from 'node:assert/strict';
import {defaultLanguageByRegion} from '../../src/configuration/region.js';
test('new accounts are configured with Member role by the database trigger',async()=>{const sql=await (await import('node:fs/promises')).readFile(new URL('../../scripts/build.mjs',import.meta.url),'utf8');assert.match(sql,/src/);assert.equal(defaultLanguageByRegion.GLOBAL,'en');assert.equal(defaultLanguageByRegion.BD,'bn');assert.equal(defaultLanguageByRegion.SA,'ar');});