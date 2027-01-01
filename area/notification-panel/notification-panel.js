// Notification Panel Area: displays the current empty-notification state.
export function notificationMarkup() {
  return '<aside id="notification-panel" class="notification-panel area--notification-panel" aria-label="Notification Panel" hidden><p>No Notification</p></aside>';
}
export function toggleNotification(force) {
  const panel=document.getElementById("notification-panel");
  if(!panel)return;
  const open=typeof force==="boolean"?force:panel.hidden;
  panel.hidden=!open;
  const trigger=document.querySelector("[data-notification-toggle]");
  if(trigger){
    trigger.setAttribute("aria-expanded",String(open));
    trigger.setAttribute("aria-label",open?"Close Notification Panel":"Open Notification Panel");
  }
}
