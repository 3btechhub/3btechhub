import React from "react";
import {PageSkeleton} from "../../../components/page-skeleton/index.jsx";
import {Card} from "../../../elements/card/index.jsx";
import {Button} from "../../../elements/button/index.jsx";
import {useRelationManager,entityTypes,relationGroups,canRelateEntities} from "../../../services/records.js";

export function RelationPage(){
 const m=useRelationManager();
 if(m.loading)return <PageSkeleton variant="form"/>;
 return <main className="page-shell">
  <Card size="large" title="Relation Manager">
   <div className="field-stack">
    <label className="field-stack">
     <span className="field-label">Content Module</span>
     <select className="input input-medium" value={m.sourceType} onChange={event=>m.setSourceType(event.currentTarget.value)}>
      {entityTypes.map(item=><option key={item.type} value={item.type}>{item.label}</option>)}
     </select>
    </label>
    <label className="field-stack">
     <span className="field-label">Select Item</span>
     <select className="input input-medium" value={m.sourceId} onChange={event=>m.selectSource(m.sourceType,event.currentTarget.value)}>
      <option value="">Select an item</option>
      {m.sourceOptions.map(item=><option key={item.id} value={item.id}>{item.name}</option>)}
     </select>
    </label>
    {!m.sourceOptions.length&&<p className="muted">No items are available in this module.</p>}
   </div>
  </Card>
  <div className="field-stack">
   {relationGroups.filter(group=>canRelateEntities(m.sourceType,group.type)).map(group=>{
    const items=m.targetGroups[group.type]||[];
    const selectedCount=items.filter(item=>m.selectedTargets.includes(group.type+"|"+item.id)).length;
    return <Card key={group.type} title={group.label}>
     <div className="field-stack">
      <p className="muted">{m.sourceId?selectedCount+" selected · "+items.length+" available":"Select a content item to load its relations."}</p>
      {items.length>0
       ?<div className="checklist">{items.map(item=>{
         const value=group.type+"|"+item.id;
         const checked=m.selectedTargets.includes(value);
         const allowed=m.canSelectTarget(group.type,item.id);
         return <label key={item.id}>
          <input type="checkbox" checked={checked} disabled={m.busy||!m.sourceId||(!allowed&&!checked)} onChange={event=>m.toggleTarget(value,event.currentTarget.checked)}/>
          <span>{item.name}{m.sourceId&&!allowed&&!checked?" · Not available for this relation":""}</span>
         </label>;
        })}</div>
       :<p className="muted">No items found in this group.</p>}
     </div>
    </Card>;
   })}
  </div>
  {m.error&&<p className="error-message">{m.error}</p>}
  {m.notice&&<p className="success-message">{m.notice}</p>}
  <div className="action-row">
   <Button type="button" disabled={m.busy||!m.sourceId||!m.hasChanges} onClick={m.save}>{m.busy?"Saving…":"Save Relations"}</Button>
   <Button type="button" variant="quiet" disabled={m.busy||!m.sourceId} onClick={()=>m.selectSource(m.sourceType,"")}>Cancel</Button>
  </div>
 </main>;
}
