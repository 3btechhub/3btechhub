import {PageSkeleton} from "../../../components/page-skeleton/index.jsx";
import React from "react";
import {Card} from "../../../elements/card/index.jsx";
import {Input} from "../../../elements/input/index.jsx";
import {Button} from "../../../elements/button/index.jsx";
import {Checklist} from "../../../elements/checklist/index.jsx";
import {useContentManager} from "../../../services/records.js";
import {IconMediaField} from "../../../components/media-uploader/icon-field.jsx";
import {MediaIcon} from "../../../components/media-uploader/media-icon.jsx";
import {Icon,getContentIconName} from "../../../elements/icon/index.jsx";
import {RelationForm} from "../../../components/relation-form/index.jsx";

export function ContentEntityPage({entityType,title}) {
 const m=useContentManager(entityType,["name","slug","description"]);
 if(m.loading)return <PageSkeleton variant="form"/>;
 return <main className="page-shell">
  <Card size="large" title={title+" Editor"}>
   <form className="field-stack" onSubmit={m.save}>
    <Input label="Name" value={m.form.name??""} onChange={e=>m.setField("name",e.target.value)} required/>
    <Input label="Slug" value={m.form.slug??""} onChange={e=>m.setField("slug",e.target.value)} required/>
    <Input label="Description" value={m.form.description??""} onChange={e=>m.setField("description",e.target.value)}/>
    <IconMediaField value={m.form.icon_media_id??""} file={m.iconFile} options={m.iconOptions} fallbackIcon={getContentIconName({name:m.form.name,slug:m.form.slug},entityType)} onChange={value=>m.setField("icon_media_id",value)} onFileChange={m.setIconFile} disabled={m.busy}/>
    <div className="field-stack"><span className="field-label">Role</span><Checklist options={m.roles.map(x=>x.name)} value={m.selectedRoles} onChange={m.setSelectedRoles}/></div>
    <div className="field-stack"><span className="field-label">Region</span><Checklist options={m.regions.map(x=>x.name)} value={m.selectedRegions} onChange={m.setSelectedRegions}/></div>
    {m.error&&<p className="error-message">{m.error}</p>}
    {m.notice&&<p className="success-message">{m.notice}</p>}
    <div className="action-row"><Button type="submit" disabled={m.busy}>Save</Button><Button type="button" variant="quiet" onClick={m.reset}>Cancel</Button><Button type="button" variant="quiet" disabled={!m.recordId||m.busy} onClick={m.remove}>Delete</Button></div>
   </form>
  </Card>
  {m.recordId&&<RelationForm sourceType={entityType} sourceId={m.recordId}/>}
  <Card title={title+" List Viewer"}>
   {m.rows.length?<div className="record-list">{m.rows.map(row=><button className="record-row" type="button" key={row.id} onClick={()=>m.selectRecord(row)}><span className="record-row-main">{m.iconOptions.find(x=>x.id===row.icon_media_id)?.signed_url?<MediaIcon src={m.iconOptions.find(x=>x.id===row.icon_media_id).signed_url}/>:<Icon name={getContentIconName(row,entityType)} size={24}/>}<strong>{row.name}</strong></span><span>{row.slug}</span></button>)}</div>:<p>No records yet.</p>}
  </Card>
 </main>;
}
