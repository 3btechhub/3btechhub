import React from "react";
import {Selector} from "../../elements/selector/index.jsx";
import {MediaUploader} from "./index.jsx";
import {MediaIcon} from "./media-icon.jsx";

export function IconMediaField({value="",file=null,options=[],onChange,onFileChange,disabled=false}){
 const uploadOption="__upload_new_icon__";
 const selected=options.find(item=>item.id===value);
 return <div className="field-stack icon-media-field">
  <span className="field-label">Icon</span>
  <Selector label="Existing Icon" options={[{value:uploadOption,label:"Upload a new Icon"},...options.map(item=>({value:item.id,label:item.name}))]} value={file?uploadOption:value||uploadOption} onChange={event=>{onChange?.(event.target.value===uploadOption?"":event.target.value);onFileChange?.(null);}} disabled={disabled}/>
  {selected?.signed_url&&!file&&<MediaIcon className="icon-media-preview" src={selected.signed_url} size={48}/>}
  <MediaUploader fileType="Icon" value={file} onChange={next=>{onFileChange?.(next);if(next)onChange?.("");}} disabled={disabled}/>
  {!options.length&&<small className="muted">No saved Icons are available. Upload a new Icon.</small>}
 </div>;
}
