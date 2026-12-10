import test from 'node:test';
import assert from 'node:assert/strict';
import {renderVisibilityChecklist} from '../../src/components/forms/visibility-checklist.js';
test('Visibility Check List renders selectable values without adding hidden defaults',()=>{const html=renderVisibilityChecklist({label:'Roles',name:'roles',items:[{value:'Visitor',label:'Visitor'},{value:'Member',label:'Member'}],selected:['Visitor'],escapeText:x=>String(x)});assert.match(html,/name="roles" value="Visitor" checked/);assert.match(html,/value="Member"/);assert.doesNotMatch(html,/Owner|Global/);});