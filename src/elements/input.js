import { escapeText } from './text.js';
export function renderField(label,name,type='text',required=false,value=''){
  return `<label class="field"><span>${escapeText(label)}</span><input name="${escapeText(name)}" type="${escapeText(type)}" ${required?'required':''} value="${escapeText(value)}"></label>`;
}
