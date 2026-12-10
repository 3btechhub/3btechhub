import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
test('Standard Style includes mobile and desktop responsive rules',async()=>{const css=await readFile(new URL('../../src/styles/standard/responsive.css',import.meta.url),'utf8');assert.match(css,/@media\s*\(min-width:/);assert.match(css,/@media\s*\(max-width:/);assert.match(css,/prefers-reduced-motion/);});