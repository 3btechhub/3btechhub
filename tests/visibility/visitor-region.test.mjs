import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

const clientSource=await readFile(new URL('../../src/services/supabase/client.js',import.meta.url),'utf8');
const rootSource=await readFile(new URL('../../src/app/root.js',import.meta.url),'utf8');

test('Visitor region is not persisted in browser storage',()=>{
  assert.match(clientSource,/setClientRegion\\(nextRegion, \\{persist=false\\} = \\{\\}\\)/);
  assert.match(clientSource,/if \\(persist\\) localStorage\\.setItem\\('3b-region', region\\)/);
  assert.match(clientSource,/else localStorage\\.removeItem\\('3b-region'\\)/);
  assert.match(rootSource,/if\\(!state\\.user\\)\\{state\\.region='GLOBAL';setClientRegion\\('GLOBAL'\\);return;\\}/);
  assert.match(rootSource,/setClientRegion\\(value,\\{persist:Boolean\\(state\\.user\\)\\}\\)/);
});

test('Visitor cannot override IP-derived region through the preference menu',()=>{
  assert.match(rootSource,/state\\.user \\? .*data-preference="region"/);
});

test('Notification recipient list has no read-state UI and remains newest-first',()=>{
  assert.match(rootSource,/order\\('sent_at',\\{ascending:false\\}\\)/);
  assert.doesNotMatch(rootSource,/unreadBadge|mark-as-read|mark-all-as-read/i);
});
