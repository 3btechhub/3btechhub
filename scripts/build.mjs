import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';

const root = process.cwd();
const out = new URL('../dist/', import.meta.url);
const dist = new URL('./', out);
if (existsSync(new URL('../index.html', import.meta.url))) {
  throw new Error('A permanent repository-root index.html is not allowed by the Notion deployment specification.');
}
await rm(dist, { recursive: true, force: true });
await mkdir(dist, { recursive: true });
for (const folder of ['app','services','functions','configuration','locales','styles']) {
  const from = new URL(`../src/${folder}/`, import.meta.url);
  if (existsSync(from)) await cp(from, new URL(`./${folder}/`, dist), { recursive: true });
}
const assets = new URL('../public/assets/', import.meta.url);
if (existsSync(assets)) await cp(assets, new URL('./assets/', dist), { recursive: true });
const basePath = '/3btechhub/';
const template = await readFile(new URL('../src/entry.html', import.meta.url), 'utf8');
const html = template.replaceAll('{{BASE_PATH}}', basePath);
await writeFile(new URL('./index.html', dist), html);
await writeFile(new URL('./404.html', dist), html);
console.log('Build complete: generated dist/index.html and dist/404.html');
