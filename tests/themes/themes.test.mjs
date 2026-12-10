import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

test('Classic, Modern and Future define the same 66 theme variables',async()=>{
  const names=[];
  for(const theme of ['classic','modern','future']){
    const css=await readFile(new URL('../../src/styles/themes/'+theme+'.css',import.meta.url),'utf8');
    const current=[...new Set([...css.matchAll(/(--theme-[a-z0-9-]+)\s*:/g)].map(match=>match[1]))].sort();
    assert.equal(current.length,66,theme+' must define 66 theme variables');
    names.push(current);
  }
  assert.deepEqual(names[1],names[0]);
  assert.deepEqual(names[2],names[0]);
});
