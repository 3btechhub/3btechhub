import { cp, mkdir, readFile, rm, writeFile, readdir } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';
import { existsSync } from 'node:fs';

const root = process.cwd();
async function verifyJavaScript(folder){
  for(const entry of await readdir(folder,{withFileTypes:true})){
    const full=resolve(folder,entry.name);
    if(entry.isDirectory()) await verifyJavaScript(full);
    else if(entry.isFile()&&entry.name.endsWith('.js')){
      const source=await readFile(full,'utf8');
      execFileSync(process.execPath,['--input-type=module','--check'],{input:source,stdio:['pipe','inherit','inherit']});
    }
  }
}
await verifyJavaScript(resolve(root,'src'));
const out = new URL('../dist/', import.meta.url);
const dist = new URL('./', out);
if (existsSync(new URL('../index.html', import.meta.url))) {
  throw new Error('A permanent repository-root index.html is not allowed by the Notion deployment specification.');
}
await rm(dist, { recursive: true, force: true });
await mkdir(dist, { recursive: true });
for (const folder of ['app','layouts','pages','components','elements','services','functions','configuration','locales','styles']) {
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
