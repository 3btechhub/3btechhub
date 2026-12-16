import test from 'node:test';
import assert from 'node:assert/strict';
import { notionSource } from '../../src/configuration/notion-source.js';

test('GitHub snapshot matches the complete active Notion database totals',()=>{
  assert.equal(notionSource.counts.registry,370);
  assert.equal(notionSource.counts.placement,35);
  assert.equal(notionSource.counts.specification,31);
  assert.equal(notionSource.registry.length,notionSource.counts.registry);
  assert.equal(notionSource.placements.length,notionSource.counts.placement);
  assert.equal(notionSource.specifications.length,notionSource.counts.specification);
});

test('Registry record IDs are unique and all active Registry records are retained',()=>{
  assert.equal(new Set(notionSource.registry.map(item=>item.id)).size,notionSource.registry.length);
  assert.ok(notionSource.registry.every(item=>item.name&&item.type));
});

test('all Registry hierarchy relations point to active Registry records',()=>{
  const ids=new Set(notionSource.registry.map(item=>item.id));
  for(const record of notionSource.registry){
    for(const key of ['parent','children','parts','used_in']){
      for(const id of record[key])assert.ok(ids.has(id),`${record.name}.${key} -> ${id}`);
    }
  }
});

test('Placement and Specification references resolve to Registry records',()=>{
  const ids=new Set(notionSource.registry.map(item=>item.id));
  for(const placement of notionSource.placements)for(const id of [...placement.item,...placement.location])assert.ok(ids.has(id),`${placement.name} -> ${id}`);
  for(const specification of notionSource.specifications)for(const id of specification.registry_items)assert.ok(ids.has(id),`${specification.name} -> ${id}`);
});

test('the authoritative Registry contains exactly one Root record',()=>{
  assert.equal(notionSource.registry.filter(item=>item.type==='Root').length,1);
});
