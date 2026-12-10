export function renderNotificationList({notifications,title,escapeText,language}){
  const rows=(notifications||[]).map(n=>'<div class="list-row"><span>'+escapeText(n.summary||n.message||'')+'</span><small class="muted">'+new Date(n.created_at||n.createdAt).toLocaleTimeString(language)+'</small></div>').join('');
  if(!rows)return '';
  return '<section class="notification-panel" role="region" aria-label="'+escapeText(title)+'"><div class="list-row"><strong>'+escapeText(title)+'</strong><button class="icon-button" type="button" data-action="notifications" aria-label="Close">×</button></div>'+rows+'</section>';
}
