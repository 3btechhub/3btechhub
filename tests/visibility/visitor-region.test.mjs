import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

const clientSource=await readFile(new URL('../../src/services/supabase/client.js',import.meta.url),'utf8');
const rootSource=await readFile(new URL('../../src/app/root.js',import.meta.url),'utf8');

test('Visitor region is not persisted in browser storage',()=>{
  assert.ok(clientSource.includes('setClientRegion(nextRegion, {persist=false} = {})'));
  assert.ok(clientSource.includes("if (persist) localStorage.setItem('3b-region', region)"));
  assert.ok(clientSource.includes("else localStorage.removeItem('3b-region')"));
  assert.ok(rootSource.includes("if(!state.user){state.region='GLOBAL';setClientRegion('GLOBAL');return;}"));
  assert.ok(rootSource.includes('setClientRegion(value,{persist:Boolean(state.user)})'));
});

test('Visitor cannot override IP-derived region through the preference menu',()=>{
  assert.ok(rootSource.includes('${state.user ? `<label class="field">'));
  assert.ok(rootSource.includes('data-preference="region"'));
});

test('Notification recipient list has no read-state UI and remains newest-first',()=>{
  assert.ok(rootSource.includes("order('sent_at',{ascending:false})"));
  const lower=rootSource.toLowerCase();
  assert.ok(!lower.includes('unreadbadge'));
  assert.ok(!lower.includes('mark-as-read'));
  assert.ok(!lower.includes('mark-all-as-read'));
});
