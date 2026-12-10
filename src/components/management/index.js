export function renderManagementRow({label,value,escapeText,permanent=false}){
  return `<div class="list-row"><span>${escapeText(label)}</span><span class="badge-text">${escapeText(value)}${permanent?' · Permanent':''}</span></div>`;
}