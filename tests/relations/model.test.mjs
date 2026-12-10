import test from 'node:test';
import assert from 'node:assert/strict';
import {moduleContentRelation,contentRelation} from '../../src/functions/relation/index.js';
test('Module-to-Content relation has only a Module source',()=>{assert.deepEqual(moduleContentRelation('module-id','content-id','owner-id'),{source_module_id:'module-id',source_content_id:null,target_content_id:'content-id',created_by:'owner-id'});});
test('Content-to-Content relation has only a Content source',()=>{assert.deepEqual(contentRelation('source-id','target-id','owner-id'),{source_module_id:null,source_content_id:'source-id',target_content_id:'target-id',created_by:'owner-id'});});