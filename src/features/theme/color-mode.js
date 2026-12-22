export function createColorModeManager(){
 const getSelectedColorMode=()=>{try{const saved=localStorage.getItem("3btechhub-color-mode");return ["system","light","dark"].includes(saved)?saved:"system";}catch(_){return "system";}};
 const getEffectiveColorMode=()=>{const selected=getSelectedColorMode();if(selected==="light"||selected==="dark")return selected;return window.matchMedia?.("(prefers-color-scheme: dark)").matches?"dark":"light";};
 const applyColorMode=mode=>{const selected=["system","light","dark"].includes(mode)?mode:"system";try{localStorage.setItem("3btechhub-color-mode",selected);}catch(_){}if(selected==="system")delete document.documentElement.dataset.theme;else document.documentElement.dataset.theme=selected;const themeColor=document.querySelector('meta[name="theme-color"]');if(themeColor)themeColor.content=getEffectiveColorMode()==="dark"?"#000000":"#ffffff";};
 return {getSelectedColorMode,getEffectiveColorMode,applyColorMode};
}
