// Color Mode Component: controls which configured color mode is active.
export function activeColorMode() {
  const current=document.documentElement.getAttribute("data-color-mode");
  if(current==="light"||current==="dark")return current;
  try{return window.localStorage.getItem("3btechhub-color-mode")==="dark"?"dark":"light";}
  catch(_){return "light";}
}
export function applyColorMode(mode) {
  const active=mode==="dark"?"dark":"light";
  document.documentElement.setAttribute("data-color-mode",active);
  const toggle=document.querySelector("[data-color-mode-toggle]");
  if(!toggle)return;
  const dark=active==="dark";
  toggle.setAttribute("aria-checked",String(dark));
  toggle.setAttribute("aria-label","Switch to "+(dark?"light":"dark")+" mode");
  const value=toggle.querySelector(".color-mode-switch__value");
  if(value)value.textContent=dark?"Dark":"Light";
}
export function toggleColorMode() {
  const next=activeColorMode()==="dark"?"light":"dark";
  try{window.localStorage.setItem("3btechhub-color-mode",next);}catch(_){}
  applyColorMode(next);
}
