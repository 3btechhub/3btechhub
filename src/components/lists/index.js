export function renderActivityRows(rows,language,escapeText){
  return (rows||[]).map(x=>`<div class="list-row"><span>${escapeText(x.summary)}</span><small class="muted">${new Date(x.created_at).toLocaleString(language)}</small></div>`).join('');
}