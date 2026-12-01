import React,{useId} from "react";
export function Tab({items,value,onChange,id,panelId,ariaLabel="Content tabs"}){
 const generatedId=useId(),baseId=id||"tabs-"+generatedId.replace(/:/g,"");
 const selected=items.find(item=>item.value===value);
 return <div className="tabs" role="tablist" aria-label={ariaLabel}>
  {items.map(item=><button key={item.value} id={baseId+"-"+item.value} type="button" role="tab" aria-selected={value===item.value} aria-controls={panelId||baseId+"-panel"} tabIndex={value===item.value?0:-1} className={"tab"+(value===item.value?" is-active":"")} onClick={()=>onChange(item.value)}>{item.label}</button>)}
 </div>;
}