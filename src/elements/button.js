import {escapeText} from './text.js';
export function renderButton({label,action='',variant='secondary'}){
  return `<button type="button" class="${escapeText(variant)}-button" ${action?`data-action="${escapeText(action)}"`:''}>${escapeText(label)}</button>`;
}