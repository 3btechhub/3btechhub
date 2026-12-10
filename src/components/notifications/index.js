export function renderNotificationList({notifications,title,emptyText,escapeText,language}){
  const rows=(notifications||[]).map(n=>`<div class="list-row"><span>${escapeText(n.summary||n.message||'')}</span><small class="muted">${new Date(n.created_at||n.createdAt).toLocaleTimeString(language)}</small></div>`).join('');
  return `<section class="notification-panel"><div class="list-row"><strong>${escapeText(title)}</strong><button class="icon-button" data-action="notifications" aria-label="Close">×</button></div>${rows||`<div class="empty-state">${escapeText(emptyText)}</div>`}</section>`;
}