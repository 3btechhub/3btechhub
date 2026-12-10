import test from 'node:test';
import assert from 'node:assert/strict';
import {validateMedia,slugify,safeHttpsUrl} from '../../src/functions/validation/index.js';
test('slug generation is readable and URL-safe',()=>assert.equal(slugify('3B TECH HUB / TV Repair'),'3b-tech-hub-tv-repair'));
test('photo size and type limits are enforced',()=>{assert.equal(validateMedia('photo',{type:'image/png',size:5242880},'').ok,true);assert.equal(validateMedia('photo',{type:'image/png',size:5242881},'').ok,false);assert.equal(validateMedia('photo',{type:'image/svg+xml',size:20},'').ok,false);});
test('video size and type limits are enforced',()=>{assert.equal(validateMedia('video',{type:'video/mp4',size:10485760},'').ok,true);assert.equal(validateMedia('video',{type:'video/mp4',size:10485761},'').ok,false);});
test('external media URLs require HTTPS',()=>{assert.equal(validateMedia('photo',null,'https://example.com/image.webp').ok,true);assert.equal(validateMedia('photo',null,'http://example.com/image.webp').ok,false);assert.equal(safeHttpsUrl('javascript:alert(1)'),null);});