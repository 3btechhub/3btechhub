import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,access} from 'node:fs/promises';
test('repository uses src entry template and no root index',async()=>{const html=await readFile(new URL('../../src/entry.html',import.meta.url),'utf8');assert.match(html,/meta name="base-path"/);await assert.rejects(access(new URL('../../index.html',import.meta.url)));});
test('deploy workflow runs tests and deploys Pages artifact',async()=>{const workflow=await readFile(new URL('../../.github/workflows/deploy.yml',import.meta.url),'utf8');assert.match(workflow,/npm test/);assert.match(workflow,/npm run build/);assert.match(workflow,/actions\/deploy-pages@v4/);});