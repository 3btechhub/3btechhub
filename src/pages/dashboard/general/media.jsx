import {PageSkeleton} from "../../../components/page-skeleton/index.jsx";
import React,{useCallback,useEffect,useMemo,useRef,useState} from "react";
import {useLocation} from "react-router-dom";
import {Card} from "../../../elements/card/index.jsx";
import {Input} from "../../../elements/input/index.jsx";
import {Button} from "../../../elements/button/index.jsx";
import {Checklist} from "../../../elements/checklist/index.jsx";
import {Selector} from "../../../elements/selector/index.jsx";
import {MediaUploader} from "../../../components/media-uploader/index.jsx";
import {supabase} from "../../../database/client.js";
import {uploadMediaAsset,replaceMediaAsset,deleteMediaAsset,getSignedMediaUrl} from "../../../services/storage.js";
import {generateSlug} from "../../../services/records.js";
import {ImagePreviewer} from "../../../components/image-previewer/index.jsx";
import {VideoPlayer} from "../../../components/video-player/index.jsx";
import {RelationForm} from "../../../components/relation-form/index.jsx";

const categories={Media:"",Photo:"Image",Video:"Video",Icon:"Icon",Gallery:""};
export function MediaPage(){
 const location=useLocation();
 const category=location.pathname.endsWith("/photo")?"Photo":location.pathname.endsWith("/video")?"Video":location.pathname.endsWith("/icon")?"Icon":location.pathname.endsWith("/gallery")?"Gallery":"Media";
 const fixedType=categories[category]||"";
 const slugManuallyEdited=useRef(false);
 const[rows,setRows]=useState([]),[roles,setRoles]=useState([]),[regions,setRegions]=useState([]),[name,setName]=useState(""),[slug,setSlug]=useState(""),[description,setDescription]=useState(""),[fileType,setFileType]=useState(fixedType||"Image"),[file,setFile]=useState(null),[selected,setSelected]=useState(null),[selectedRoles,setSelectedRoles]=useState([]),[selectedRegions,setSelectedRegions]=useState([]),[loading,setLoading]=useState(true),[busy,setBusy]=useState(false),[error,setError]=useState(""),[notice,setNotice]=useState("");
 const load=useCallback(async()=>{if(!supabase){setLoading(false);return;}setLoading(true);const table=category==="Gallery"?"Gallery":category;const[a,b,c]=await Promise.all([supabase.from(table).select("*").order("created_at",{ascending:false}),supabase.from("Role").select("id,name").order("name"),supabase.from("Region").select("id,name").order("name")]);if(a.error)setError(a.error.message);const list=await Promise.all((a.data||[]).map(async x=>{try{return{...x,signed_url:await getSignedMediaUrl(x.url||x.storage_path||x.file_path)};}catch{return{...x,signed_url:""};}}));setRows(list);setRoles(b.data||[]);setRegions(c.data||[]);if(b.error||c.error)setError(b.error?.message||c.error?.message||"Options unavailable.");setLoading(false);},[category]);
 useEffect(()=>{load();},[load]);
 useEffect(()=>{if(fixedType)setFileType(fixedType);else if(!selected)setFileType("Image");},[fixedType,selected]);
 const visibleRows=useMemo(()=>rows.filter(x=>!fixedType||x.file_type===fixedType),[rows,fixedType]);
 function setNameValue(value){setName(value);if(!slugManuallyEdited.current)setSlug(generateSlug(value));}
 function setSlugValue(value){setSlug(value);slugManuallyEdited.current=Boolean(String(value??"").trim());}
 function reset(){slugManuallyEdited.current=false;setName("");setSlug("");setDescription("");setFileType(fixedType||"Image");setFile(null);setSelected(null);setSelectedRoles([]);setSelectedRegions([]);setError("");setNotice("");}
 async function choose(x){slugManuallyEdited.current=false;setSelected(x);setName(x.name);setSlug(x.slug);setDescription(x.description||"");setFileType(x.file_type);setFile(null);const[r,g]=await Promise.all([supabase.from("content_role_visibility").select("role:roles(name)").eq("entity_type","media").eq("entity_id",x.id),supabase.from("content_region_visibility").select("region:regions(name)").eq("entity_type","media").eq("entity_id",x.id)]);setSelectedRoles((r.data||[]).map(y=>y.role?.name).filter(Boolean));setSelectedRegions((g.data||[]).map(y=>y.region?.name).filter(Boolean));}
 async function save(e){e.preventDefault();setBusy(true);setError("");setNotice("");try{if(!name.trim()||!slug.trim())throw new Error("Name and Slug are required.");const roleIds=roles.filter(x=>selectedRoles.includes(x.name)).map(x=>x.id),regionIds=regions.filter(x=>selectedRegions.includes(x.name)).map(x=>x.id);if(file){const payload={file,fileType,name,slug,description,roleIds,regionIds};if(selected)await replaceMediaAsset({...payload,mediaId:selected.id});else await uploadMediaAsset(payload);}else if(selected){const{error}=await supabase.from(category==="Gallery"?"Gallery":category).update({name,slug,description}).eq("id",selected.id);if(error)throw error;const{error:v}=await supabase.rpc("replace_content_visibility",{p_entity_type:"media",p_entity_id:selected.id,p_role_ids:roleIds,p_region_ids:regionIds});if(v)throw v;}else throw new Error("Choose a file before uploading.");setNotice("Media saved.");reset();await load();}catch(err){setError(err.message||"Media could not be saved.");}setBusy(false);}
 async function remove(){if(!selected||!window.confirm("Delete this media? Linked Relations must be removed first."))return;setBusy(true);setError("");try{await deleteMediaAsset(selected.id);setNotice("Media deleted.");reset();await load();}catch(err){setError(err.message||"Media could not be deleted.");}setBusy(false);}
 if(loading)return <PageSkeleton variant="form"/>;
 const title=category==="Photo"?"Photo Library":category==="Video"?"Video Library":category==="Icon"?"Icon Library":category==="Gallery"?"Gallery":"Media Library";
 return <main className="page-shell">

  <Card size="large" title={category==="Photo"?"Photo Editor":category==="Video"?"Video Editor":category==="Icon"?"Icon Editor":category==="Gallery"?"Gallery Editor":"Media Editor"}>
   <form className="field-stack" onSubmit={save}>
    <Input label="Name" value={name} onChange={e=>setNameValue(e.target.value)} required/>
    <Input label="Slug" value={slug} onChange={e=>setSlugValue(e.target.value)} required/>
    <Input label="Description" value={description} onChange={e=>setDescription(e.target.value)}/>
    <Selector label="File Type" options={category==="Gallery"?["Image","Video"]:category==="Media"?["Image","Video","Icon","Document"]:[fixedType]} value={fileType} onChange={e=>setFileType(e.target.value)} disabled={Boolean(selected)||Boolean(fixedType)}/>
    <MediaUploader fileType={fileType} value={file} onChange={setFile} disabled={busy}/>
    <Input label="Url" value={selected?.signed_url||""} readOnly/>
    <div className="field-stack"><span className="field-label">Role</span><Checklist options={roles.map(x=>x.name)} value={selectedRoles} onChange={setSelectedRoles}/></div>
    <div className="field-stack"><span className="field-label">Region</span><Checklist options={regions.map(x=>x.name)} value={selectedRegions} onChange={setSelectedRegions}/></div>
    {error&&<p className="error-message" role="alert">{error}</p>}{notice&&<p className="success-message" role="status">{notice}</p>}
    <div className="action-row"><Button type="submit" disabled={busy}>{busy?"Uploading…":selected?(file?"Replace":"Save"):"Upload"}</Button><Button type="button" variant="quiet" onClick={reset}>Cancel</Button><Button type="button" variant="quiet" disabled={!selected||busy} onClick={remove}>Delete</Button></div>
   </form>
  </Card>
  <Card title={title} iconName={category==="Photo"?"dash-photos":category==="Video"?"dash-videos":category==="Icon"?"dash-icons":category==="Media"?"dash-media":"section-gallery"}>
   {visibleRows.length?<div className="record-list">{visibleRows.map(x=><div className="record-entry" key={x.id}><button className="record-row" type="button" onClick={()=>choose(x)}><strong>{x.name}</strong><span>{x.file_type} · {((x.size_bytes??x.file_size??0)/1024).toFixed(1)} KB</span></button>{x.signed_url&&x.file_type==="Image"&&<ImagePreviewer className="media-preview" src={x.signed_url} alt={x.name}/>}{x.signed_url&&x.file_type==="Video"&&<VideoPlayer className="media-preview" src={x.signed_url} controls preload="metadata"/>}{x.signed_url&&x.file_type==="Icon"&&<ImagePreviewer className="media-preview" src={x.signed_url} alt={x.name}/>}</div>)}</div>:<p>No {category} records yet.</p>}
  </Card>
 </main>;
}
