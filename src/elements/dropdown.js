import {escapeText} from './text.js';
export function renderDropdown({label,name,options=[],value='',dataPreference=''}){
  return `<label class="field"><span>${escapeText(label)}</span><select name="${escapeText(name)}" ${dataPreference?`data-preference="${escapeText(dataPreference)}"`:''}>${options.map(x=>`<option value="${escapeText(x.value)}" ${x.value===value?'selected':''}>${escapeText(x.label)}</option>`).join('')}</select></label>`;
}