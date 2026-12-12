import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

test('Classic, Modern and Future define the same 94 theme variables',async()=>{
  const names=[];
  for(const theme of ['classic','modern','future']){
    const css=await readFile(new URL('../../src/styles/themes/'+theme+'.css',import.meta.url),'utf8');
    const current=[...new Set([...css.matchAll(/(--theme-[a-z0-9-]+)\s*:/g)].map(match=>match[1]))].sort();
    assert.equal(current.length,94,theme+' must define 94 theme variables');
    names.push(current);
  }
  assert.deepEqual(names[1],names[0]);
  assert.deepEqual(names[2],names[0]);
});

test('all advanced theme variables are present in every theme',async()=>{
  const required=['--theme-surface-blur','--theme-surface-transparency','--theme-overlay-color','--theme-noise-opacity','--theme-border-style','--theme-border-glow','--theme-shadow-ambient','--theme-shadow-layer','--theme-shadow-glow','--theme-letter-spacing-body','--theme-letter-spacing-heading','--theme-text-decoration-style','--theme-text-glow','--theme-icon-background','--theme-icon-glow','--theme-card-elevation','--theme-card-hover-transform','--theme-button-depth','--theme-button-shine','--theme-button-press-transform','--theme-hover-intensity','--theme-active-scale','--theme-focus-effect','--theme-motion-enter','--theme-motion-exit','--theme-motion-reveal','--theme-motion-stagger','--theme-effect-blur'];
  for(const theme of ['classic','modern','future']){
    const css=await readFile(new URL('../../src/styles/themes/'+theme+'.css',import.meta.url),'utf8');
    for(const variable of required)assert.match(css,new RegExp(variable.replace(/[.*+?^${}()|[\\]\\]/g,'\\$&')+'\\s*:'));
  }
});
