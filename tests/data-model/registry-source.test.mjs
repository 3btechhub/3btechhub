import test from 'node:test';
import assert from 'node:assert/strict';
import {notionSource} from '../../src/configuration/notion-source.js';
import {registryRecords,placementRecords,specificationRecords,registryById,pageRecords,layoutRecords,rootRecord,rootDestination} from '../../src/pages/index.js';

test('the current Registry, Placement and Specification datasets are the only structure source',()=>{
  assert.equal(registryRecords.length,359);
  assert.equal(placementRecords.length,35);
  assert.equal(specificationRecords.length,30);
  assert.equal(pageRecords.length,23);
  assert.equal(layoutRecords.length,40);
  assert.equal(rootRecord?.type,'Root');
  assert.equal(rootDestination?.name,'Home Page');
  assert.equal(notionSource.counts.registry,registryRecords.length);
});

test('Registry names and record IDs are unique and all relationships resolve',()=>{
  assert.equal(new Set(registryRecords.map(record=>record.id)).size,registryRecords.length);
  assert.equal(new Set(registryRecords.map(record=>record.name.toLowerCase())).size,registryRecords.length);
  for(const record of registryRecords){
    for(const field of ['parent','children','parts','used_in']){
      assert.ok(record[field].every(id=>registryById.has(id)),`${record.name} ${field}`);
    }
  }
});

test('Placement references valid Registry records and preserves type, order and behavior',()=>{
  for(const placement of placementRecords){
    assert.ok(placement.item.length>0);
    assert.ok(placement.location.length>0);
    assert.ok(placement.item.every(id=>registryById.has(id)));
    assert.ok(placement.location.every(id=>registryById.has(id)));
    assert.ok(placement.type && Number.isInteger(placement.order));
  }
});

test('Specification references valid Registry records and retain their source rules',()=>{
  for(const specification of specificationRecords){
    assert.ok(specification.registry_items.every(id=>registryById.has(id)));
    assert.ok(specification.name && specification.rule && specification.expected_behavior);
  }
});

test('no Page permissions or Page-to-Layout mappings are invented',()=>{
  assert.ok(pageRecords.every(record=>!('permissions' in record)));
  const explicitPageLayout=placementRecords.filter(placement=>
    placement.type==='Uses' &&
    placement.item.some(id=>registryById.get(id)?.type==='Layout') &&
    placement.location.some(id=>registryById.get(id)?.type==='Page')
  );
  assert.equal(explicitPageLayout.length,1);
  assert.equal(registryById.get(explicitPageLayout[0].location[0]).name,'Home Page');
  assert.equal(registryById.get(explicitPageLayout[0].item[0]).name,'Landing Page Layout');
});

test('Home Page section order is derived from the explicit Landing Page Layout placements',()=>{
  const page=pageRecords.find(record=>record.name==='Home Page');
  const use=placementRecords.find(placement=>
    placement.type==='Uses' && placement.location.includes(page.id) &&
    placement.item.some(id=>registryById.get(id)?.type==='Layout')
  );
  const layoutId=use.item.find(id=>registryById.get(id)?.type==='Layout');
  const sections=placementRecords
    .filter(placement=>placement.type==='Contains' && placement.location.includes(layoutId))
    .sort((a,b)=>a.order-b.order)
    .map(placement=>registryById.get(placement.item[0]).name);
  assert.deepEqual(sections,['Intro','What We Do','Related Products','Our Services','Our Products','Workshops','Technicians','Contacts','Gallery']);
});

test('Media and Notification Page component relationships come directly from Placement',()=>{
  const media=pageRecords.find(record=>record.name==='Media');
  const mediaComponents=placementRecords
    .filter(placement=>placement.type==='Contains' && placement.location.includes(media.id))
    .sort((a,b)=>a.order-b.order)
    .map(placement=>registryById.get(placement.item[0]).name);
  assert.deepEqual(mediaComponents,['Photo','Video']);
  const notifications=pageRecords.find(record=>record.name==='Notification Page');
  const notificationUse=placementRecords.find(placement=>
    placement.type==='Uses' && placement.location.includes(notifications.id)
  );
  assert.deepEqual(notificationUse.item.map(id=>registryById.get(id).name),['Notification']);
});
