import React from "react";
export function Toggle({checked,onChange,label,disabled=false,id,name}){
 return <label className={"toggle"+(disabled?" is-disabled":"")} htmlFor={id}>
  <input id={id} name={name} type="checkbox" checked={Boolean(checked)} disabled={disabled} onChange={event=>onChange?.(event.target.checked)}/>
  <span>{label}</span>
 </label>;
}