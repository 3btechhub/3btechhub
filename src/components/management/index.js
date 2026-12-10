export function renderManagementRow({label,value,escapeText,actionHtml='',permanent=false}){
  return `<div class="list-row"><span>${escapeText(label)}</span><span class="actions"><span class="badge-text">${escapeText(value)}${permanent?' · Permanent':''}</span>${actionHtml}</span></div>`;
}