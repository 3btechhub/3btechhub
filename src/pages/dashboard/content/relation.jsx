import {PageSkeleton} from "../../../components/page-skeleton/index.jsx";
import React from "react";
import {Card} from "../../../elements/card/index.jsx";
import {Checklist} from "../../../elements/checklist/index.jsx";
import {Button} from "../../../elements/button/index.jsx";
import {useRelationManager,entityTypes} from "../../../services/records.js";

export function RelationPage(){
 const m=useRelationManager();
 const sourceOptions=entityTypes.map(x=>({value:x.type,label:x.label}));
 if(m.loading)return <PageSkeleton variant="form"/>;
 return <main className="page-shell">
  <Card size="large" title="Relation Editor">
   <form className="field-stack" onSubmit={m.save}>
    <span className="field-label">Source Field</span>
    <label className="field-stack">
     <span className="field-label">Type</span>
     <select className="input input-medium" value={m.sourceType} onChange={event=>{m.setSourceType(event.currentTarget.value);m.setSourceId("");m.setSelectedTargets([]);}}>
      {sourceOptions.map(option=><option key={option.value} value={option.value}>{option.label}</option>)}
     </select>
    </label>
    <label className="field-stack">
     <span className="field-label">Source Name (required)</span>
     <select className="input input-medium" required value={m.sourceId} onChange={event=>{m.setSourceId(event.currentTarget.value);m.setSelectedTargets([]);}}>
      <option value="">Select Source Name</option>
      {m.sourceOptions.map(item=><option key={item.id} value={item.id}>{item.name}</option>)}
     </select>
     {!m.sourceOptions.length&&<p>No source records are available for this type.</p>}
    </label>
    <span className="field-label">Target Records</span>
    <p className="muted">Only compatible content types are available for the selected Source Type.</p>
    {!m.sourceId?<p>Select a Source Name first.</p>:m.targetOptions.length?<Checklist options={m.targetOptions} value={m.selectedTargets} onChange={m.setSelectedTargets}/>:<p>No eligible Target records are available.</p>}
    {m.error&&<p className="error-message">{m.error}</p>}
    {m.notice&&<p className="success-message">{m.notice}</p>}
    <div className="action-row">
     <Button type="submit" disabled={m.busy||!m.sourceId||!m.selectedTargets.length}>Save</Button>
     <Button type="button" variant="quiet" onClick={()=>{m.setSourceId("");m.setSelectedTargets([]);m.setSelectedRelation(null);}}>Cancel</Button>
     <Button type="button" variant="quiet" disabled={!m.selectedRelation||m.busy} onClick={m.remove}>Delete</Button>
    </div>
   </form>
  </Card>
  <Card title="Existed List" iconName="relation-list-viewer">
   {m.relations.length?<div className="record-list">{m.relations.map(item=><button className={m.selectedRelation?.id===item.id?"record-row selected":"record-row"} type="button" key={item.id} onClick={()=>m.setSelectedRelation(item)}>
    <strong>{entityTypes.find(type=>type.type===item.source_type)?.label} ↔ {entityTypes.find(type=>type.type===item.target_type)?.label}</strong>
    <span>{m.records[item.source_type]?.find(record=>record.id===item.source_id)?.name||item.source_id} · {m.records[item.target_type]?.find(record=>record.id===item.target_id)?.name||item.target_id}</span>
   </button>)}</div>:<p>No Relations yet.</p>}
  </Card>
 </main>;
}
