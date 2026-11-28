export function watchColorScheme(onChange){
 if(typeof window==="undefined"||typeof window.matchMedia!=="function"){onChange("light");return()=>{};}
 const query=window.matchMedia("(prefers-color-scheme: dark)"),update=()=>onChange(query.matches?"dark":"light");update();
 if(typeof query.addEventListener==="function"){query.addEventListener("change",update);return()=>query.removeEventListener("change",update);}
 if(typeof query.addListener==="function"){query.addListener(update);return()=>query.removeListener(update);}
 return()=>{};
}
