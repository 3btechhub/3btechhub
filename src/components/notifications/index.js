export function renderNotificationList({notifications,title,escapeText,language}){
  const rows=(notifications||[]).map(n=>'<article class="list-row notification-item"><span><strong>'+escapeText(n.title||'')+'</strong><span>'+escapeText(n.message||n.summary||'')+'</span></span><small class="muted">'+new Date(n.sent_at||n.created_at||n.createdAt).toLocaleTimeString(language)+'</small></article>').join('');
  if(!rows)return '';
  return '<section class="notification-panel" role="region" aria-label="'+escapeText(title)+'"><div class="list-row"><strong>'+escapeText(title)+'</strong><button class="icon-button" type="button" data-action="notifications" aria-label="Close">×</button></div>'+rows+'</section>';
}
