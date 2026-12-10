export function renderJsonEditor({label,name,value,escapeText}){
  return `<label class="field"><span>${escapeText(label)} (JSON)</span><textarea name="${escapeText(name)}" rows="8">${escapeText(JSON.stringify(value,null,2))}</textarea></label>`;
}