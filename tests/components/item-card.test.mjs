import test from 'node:test';
import assert from 'node:assert/strict';
import {renderItemCard} from '../../src/components/cards/item-card.js';
test('item card contains only title and right-side icon/image',()=>{const html=renderItemCard({item:{title:'TV',description:'not shown'},path:'detail/tv',basePath:'/3btechhub/',escapeText:x=>String(x),iconUrl:null});assert.match(html,/<strong>TV<\/strong>/);assert.match(html,/item-icon-placeholder/);assert.doesNotMatch(html,/not shown/);});
test('item card escapes names and links',()=>{const html=renderItemCard({item:{title:'<script>'},path:'detail/x',basePath:'/',escapeText:x=>String(x).replaceAll('<','&lt;'),iconUrl:null});assert.doesNotMatch(html,/<script>/);});