export function renderNotificationToast({message,escapeText}){
  if(!message)return '';
  return `<div class="toast-area"><div class="toast" role="status" aria-live="polite">${escapeText(message)}</div></div>`;
}
