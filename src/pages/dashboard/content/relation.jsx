import React from "react";
import {PageSkeleton} from "../../../components/page-skeleton/index.jsx";
import {Card} from "../../../elements/card/index.jsx";
import {Button} from "../../../elements/button/index.jsx";
import {useRelationManager,entityTypes,relationGroups,relationFieldOptions,canRelateEntities} from "../../../services/records.js";

export function RelationPage(){
 const m=useRelationManager();
 if(m.loading)return <PageSkeleton variant="form"/>;
 return <main className="page-shell">
  <Card size="large" title="Relation Manager">
   <div className="field-stack">
    <label className="field-stack">
     <span className="field-label">Source Type</span>
     <select className="input input-medium" value={m.sourceType} onChange={event=>m.setSourceType(event.currentTarget.value)}>
      {entityTypes.map(item=><option key={item.type} value={item.type}>{item.type==="media"?"Gallery":item.label}</option>)}
     </select>
    </label>
    <label className="field-stack">
     <span className="field-label">Source Name</span>
     <select className="input input-medium" value={m.sourceId} onChange={event=>m.selectSource(m.sourceType,event.currentTarget.value)}>
      <option value="">Select an item</option>
      {m.sourceOptions.map(item=><option key={item.id} value={item.id}>{item.name}{item.type?" · "+item.type:item.file_type?" · "+item.file_type:""}</option>)}
     </select>
    </label>
    {!m.sourceOptions.length&&<p className="muted">No items are available in this module.</p>}
   </div>
  </Card>
  {m.sourceId&&<div className="field-stack">
   {relationGroups.filter(group=>canRelateEntities(m.sourceType,group.type)).map((group,index)=>{
    const items=m.targetGroups[group.type]||[];
    const selectedCount=items.filter(item=>m.selectedTargets.includes(group.type+"|"+item.id)).length;
    const config=m.displayConfigs[group.type]||{};
    const fields=relationFieldOptions[group.type]||[];
    const selectedFields=config.display_fields||fields;
    return <Card key={group.type} title={group.label}>
     <div className="field-stack">
      <p className="muted">{selectedCount} selected · {items.length} available</p>
      {items.length>0
       ?<div className="checklist">{items.map(item=>{
         const value=group.type+"|"+item.id;
         const checked=m.selectedTargets.includes(value);
         const allowed=m.canSelectTarget(group.type,item.id);
         return <label key={item.id}>
          <input type="checkbox" checked={checked} disabled={m.busy||(!allowed&&!checked)} onChange={event=>m.toggleTarget(value,event.currentTarget.checked)}/>
          <span>{item.name}{item.type?" · "+item.type:item.file_type?" · "+item.file_type:""}{!allowed&&!checked?" · Not available for this relation":""}</span>
         </label>;
        })}</div>
       :<p className="muted">No items found in this group.</p>}
      <div className="field-stack">
       <span className="field-label">Details Page Display Fields</span>
       <div className="checklist">{fields.map(field=><label key={field}>
        <input type="checkbox" checked={selectedFields.includes(field)} disabled={m.busy} onChange={event=>m.setDisplayFields(group.type,event.currentTarget.checked?[...selectedFields,field]:selectedFields.filter(value=>value!==field))}/>
        <span>{field}</span>
       </label>)}</div>
      </div>
      <label className="field-stack">
       <span className="field-label">Display Order</span>
       <input className="input input-medium" type="number" min="0" value={config.display_order??index} disabled={m.busy} onChange={event=>m.setDisplayOrder(group.type,event.currentTarget.value)}/>
      </label>
      <label className="checklist">
       <input type="checkbox" checked={config.is_visible!==false} disabled={m.busy} onChange={event=>m.setGroupVisibility(group.type,event.currentTarget.checked)}/>
       <span>Visibility</span>
      </label>
     </div>
    </Card>;
   })}
  </div>}
  {m.error&&<p className="error-message">{m.error}</p>}
  {m.notice&&<p className="success-message">{m.notice}</p>}
  <div className="action-row">
   <Button type="button" disabled={m.busy||!m.sourceId||!m.hasChanges&&!Object.keys(m.displayConfigs).length} onClick={m.save}>{m.busy?"Saving…":"Save Changes"}</Button>
   <Button type="button" variant="quiet" disabled={m.busy||!m.sourceId} onClick={()=>m.selectSource(m.sourceType,"")}>Cancel</Button>
  </div>
 </main>;
}
