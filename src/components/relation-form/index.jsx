import React,{useEffect} from "react";
import {Card} from "../../elements/card/index.jsx";
import {Button} from "../../elements/button/index.jsx";
import {PageSkeleton} from "../page-skeleton/index.jsx";
import {useRelationManager,relationGroups,relationFieldOptions,canRelateEntities} from "../../services/records.js";

export function RelationForm({sourceType,sourceId}){
 const m=useRelationManager();
 useEffect(()=>{if(!m.loading&&sourceId)m.selectSource(sourceType,sourceId);},[m.loading,sourceType,sourceId]);
 if(!sourceId)return null;
 if(m.loading)return <PageSkeleton variant="form"/>;
 return <Card title="Relation Form" iconName="content-relation">
  <div className="field-stack">
   {relationGroups.filter(group=>canRelateEntities(sourceType,group.type)).map((group,index)=>{
    const items=m.targetGroups[group.type]||[];
    const selectedCount=items.filter(item=>m.selectedTargets.includes(group.type+"|"+item.id)).length;
    const config=m.displayConfigs[group.type]||{};
    const fields=relationFieldOptions[group.type]||[];
    const selectedFields=config.display_fields||fields;
    return <section className="relation-form-group" key={group.type}>
     <h3>{group.label}</h3><div className="field-stack">
      <p className="muted">{selectedCount} selected · {items.length} available</p>
      {items.length?<div className="checklist">{items.map(item=>{const value=group.type+"|"+item.id,checked=m.selectedTargets.includes(value),allowed=m.canSelectTarget(group.type,item.id);return <label key={item.id}><input type="checkbox" checked={checked} disabled={m.busy||(!allowed&&!checked)} onChange={event=>m.toggleTarget(value,event.currentTarget.checked)}/><span>{item.name}{item.type?" · "+item.type:item.file_type?" · "+item.file_type:""}{!allowed&&!checked?" · Not available for this relation":""}</span></label>;})}</div>:<p className="muted">No items found in this group.</p>}
      <div className="field-stack"><span className="field-label">Details Page Display Fields</span><div className="checklist">{fields.map(field=><label key={field}><input type="checkbox" checked={selectedFields.includes(field)} disabled={m.busy} onChange={event=>m.setDisplayFields(group.type,event.currentTarget.checked?[...selectedFields,field]:selectedFields.filter(value=>value!==field))}/><span>{field}</span></label>)}</div></div>
      <label className="field-stack"><span className="field-label">Display Order</span><input className="input input-medium" type="number" min="0" value={config.display_order??index} disabled={m.busy} onChange={event=>m.setDisplayOrder(group.type,event.currentTarget.value)}/></label>
      <label className="checklist"><input type="checkbox" checked={config.is_visible!==false} disabled={m.busy} onChange={event=>m.setGroupVisibility(group.type,event.currentTarget.checked)}/><span>Visibility</span></label>
     </div>
    </section>;
   })}
   {m.error&&<p className="error-message" role="alert">{m.error}</p>}
   {m.notice&&<p className="success-message" role="status">{m.notice}</p>}
   <div className="action-row"><Button type="button" disabled={m.busy||!m.sourceId||!m.hasChanges&&!Object.keys(m.displayConfigs).length} onClick={m.save}>{m.busy?"Saving…":"Save Changes"}</Button><Button type="button" variant="quiet" disabled={m.busy||!m.sourceId} onClick={()=>m.selectSource(sourceType,sourceId)}>Cancel</Button></div>
  </div>
 </Card>;
}