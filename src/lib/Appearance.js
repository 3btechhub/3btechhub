const root=document.documentElement;
try{
 const theme=localStorage.getItem("3btechhub:active-theme")||"Classic";
 root.dataset.theme=theme.toLowerCase();
 const saved=JSON.parse(localStorage.getItem("3btechhub:color-settings")||"null");
 if(saved){
  root.dataset.colorMode=saved.mode||"light";
  (saved[saved.mode]||[]).forEach(token=>root.style.setProperty(token.key,token.value));
 }
}catch{}
