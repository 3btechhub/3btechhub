import React,{useCallback,useEffect,useState} from "react";
import {Link} from "react-router-dom";
import {Card} from "../../elements/card/index.jsx";
import {PageSkeleton} from "../../components/page-skeleton/index.jsx";
import {MediaUploader} from "../../components/media-uploader/index.jsx";
import {RelationForm,RELATION_MODULE_OPTIONS} from "../../components/relation-controller/RelationForm.jsx";
import {usePermissions} from "../../services/permissions.js";
import {useAuth} from "../../services/authentication.js";
import {MediaIcon} from "../../components/media-uploader/media-icon.jsx";
import {VideoPlayer} from "../../components/video-player/index.jsx";
import {supabase} from "../../database/client.js";
import {useLanguage} from "../../services/language.js";
import {createSlug} from "../../components/slug/index.js";
import {uploadMediaAsset,replaceMediaAsset,deleteMediaAsset,getSignedMediaUrl} from "../../services/storage.js";

const MODULES={
 audit:{label:"Audit",table:"Audit",icon:"audit-history",permission:"audit",fields:[],readOnly:true},
 region:{label:"Region",table:"Region",icon:"field-region",permission:"region",fields:[{key:"name",required:true},{key:"slug"}]},
 language:{label:"Language",table:"Language",icon:"card-language",permission:"language",fields:[{key:"name",required:true}]},
 theme:{label:"Theme",table:"Theme",icon:"nav-theme",permission:"theme",fields:[{key:"name",required:true}]},
 setting:{label:"Setting",table:"Setting",icon:"dash-settings",permission:"setting",fields:[{key:"name",required:true}]},
 relation:{label:"Relation",table:"Relation",icon:"content-browser",permission:"relation",fields:[
  {key:"source_module",label:"Source Module",required:true,type:"select",options:RELATION_MODULE_OPTIONS},
  {key:"source_id",required:true,label:"Source Record",type:"select"},
  {key:"target_module",label:"Target Module",required:true,type:"select",options:["Audit","Region","Language","Theme","Setting","Relation","Service Category","Product Category","Product","Workshop","Technician","Gallery","Photo","Video","Icon","User","Role","Permission"]},
  {key:"target_id",required:true,label:"Target Record",type:"select"},
  {key:"relation_type",required:true,label:"Relation Type"}
 ]},
 "service-category":{label:"Service Category",table:"Service Category",icon:"section-service-category",permission:"content.service",fields:[{key:"name",required:true,type:"select",options:["Buy","Sell","Repair","Install","Maintenance","Home Delivery"]},{key:"slug"},{key:"description",type:"textarea"}]},
 "product-category":{label:"Product Category",table:"Product Category",icon:"field-category",permission:"content.product_category",fields:[{key:"name",required:true,type:"select",options:["Television","Phone","Satellite Dish","Security Camera"]},{key:"slug"}]},
 "product":{label:"Product",table:"Product",icon:"section-product",permission:"content.product",fields:[{key:"name",required:true,type:"select",options:["LED TV","TV Remote","TV Stand","TV Wall Mount","Remote Battery","Feature Phone","Smartphone","Phone Cover","Phone Display","Satellite Dish","Satellite LNB","Satellite Receiver","Coaxial Cable","HDMI Cable","Receiver Charger","Receiver Remote","Security Camera","Camera DVR","Camera Adapter"]},{key:"slug"},{key:"description",type:"textarea"}]},
 workshop:{label:"Workshop",table:"Workshop",icon:"dash-workshop",permission:"content.workshop",fields:[{key:"name",required:true},{key:"slug"},{key:"description",type:"textarea"}]},
 technician:{label:"Technician",table:"Technician",icon:"dash-technician",permission:"content.technician",fields:[{key:"name",required:true},{key:"slug"},{key:"description",type:"textarea"}]},
 gallery:{label:"Gallery",table:"Gallery",icon:"section-gallery",permission:"content.media",mediaType:"Gallery",mediaTable:"Gallery"},
 photo:{label:"Photo",table:"Photo",icon:"dash-photos",permission:"content.media",mediaType:"Image",mediaTable:"Photo"},
 video:{label:"Video",table:"Video",icon:"dash-videos",permission:"content.media",mediaType:"Video",mediaTable:"Video"},
 icon:{label:"Icon",table:"Icon",icon:"dash-icons",permission:"content.media",mediaType:"Icon",mediaTable:"Icon"},
 user:{label:"User",table:"User",icon:"dash-user",permission:"user",special:"user"},
 role:{label:"Role",table:"Role",icon:"dash-role",permission:"role",fields:[{key:"name",required:true}]},
 permission:{label:"Permission",table:"Permission",icon:"dash-permission",permission:"permission",fields:[{key:"name",required:true}]}
};

function emptyForm(config){return Object.fromEntries((config.fields||[]).map(field=>[field.key,field.type==="checkbox"?false:field.type==="json"?(field.defaultValue||"{}"):""]));}
function displayValue(value){if(value===null||value===undefined||value==="")return "";if(typeof value==="object")return JSON.stringify(value);return String(value);}
function Field({field,value,onChange,t}){
 const label=t(field.label||field.key.replaceAll("_"," "));
 if(field.type==="checkbox")return <label className="module-check-field"><input type="checkbox" checked={Boolean(value)} onChange={event=>onChange(event.target.checked)}/><span>{label}</span></label>;
 if(field.type==="textarea"||field.type==="json")return <label className="field-stack"><span className="field-label">{label}</span><textarea className="input input-large" rows={field.type==="json"?6:3} value={value??""} required={field.required} onChange={event=>onChange(event.target.value)} /></label>;
 if(field.type==="select")return <label className="field-stack"><span className="field-label">{label}</span><select className="input input-medium" value={value??""} required={field.required} onChange={event=>onChange(event.target.value)}><option value="">Select</option>{field.options.map(option=><option key={option} value={option}>{t(option)}</option>)}</select></label>;
 return <label className="field-stack"><span className="field-label">{label}</span><input className="input input-medium" type={field.type||"text"} value={value??""} required={field.required} onChange={event=>onChange(event.target.value)}/></label>;
}

function ModulePage({moduleKey}){
 const config=MODULES[moduleKey],{t}=useLanguage(),{can}=usePermissions(),{role:currentRole}=useAuth();
 const[rows,setRows]=useState([]),[roles,setRoles]=useState([]),[iconFile,setIconFile]=useState(null),[sourceOptions,setSourceOptions]=useState([]),[targetOptions,setTargetOptions]=useState([]),[loading,setLoading]=useState(true),[error,setError]=useState(""),[notice,setNotice]=useState("");
 const[editingId,setEditingId]=useState(""),[form,setForm]=useState(()=>config?emptyForm(config):{}),[busy,setBusy]=useState(false);
 const[file,setFile]=useState(null),[mediaName,setMediaName]=useState(""),[mediaSlug,setMediaSlug]=useState(""),[mediaDescription,setMediaDescription]=useState(""),[galleryType,setGalleryType]=useState("Image");
 const[password,setPassword]=useState("");

 const load=useCallback(async()=>{
  if(!config||!supabase){setError("This module is not available.");setLoading(false);return;}
  setLoading(true);setError("");
  try{
   if(config.special==="user"){
    const{data,error}=await supabase.from("User").select("id,name,email,status,avatar_url,role_id,role:Role!User_role_id_fkey(name)").order("created_at",{ascending:false}).limit(200);
    if(error)throw error;setRows(data||[]);
    const roleResult=await supabase.from("Role").select("id,name").order("name");if(!roleResult.error)setRoles(roleResult.data||[]);
   }else{
    const{data,error}=await supabase.from(config.table).select("*").limit(200);
    if(error)throw error;
    let next=data||[];
    if(config.mediaType)next=await Promise.all(next.map(async row=>({...row,signed_url:row.url||await getSignedMediaUrl(row.file_path)})));
    setRows(next.slice().sort((a,b)=>String(a.name||a.summary||a.action||"").localeCompare(String(b.name||b.summary||b.action||""))));
   }
  }catch(err){setError(err.message||"Module information could not be loaded.");}
  finally{setLoading(false);}
 },[config]);

 useEffect(()=>{load();},[load]);

 useEffect(()=>{
  if(moduleKey!=="relation"||!supabase){setSourceOptions([]);setTargetOptions([]);return;}
  let active=true;
  async function loadOptions(moduleName,setOptions){
   if(!moduleName){setOptions([]);return;}
   const {data,error}=await supabase.from(moduleName).select("*").limit(200);
   if(!active)return;
   if(error){setOptions([]);setError(error.message||"Relation records could not be loaded.");return;}
   setOptions((data||[]).map(row=>({value:row.id,label:row.name||row.slug||row.summary||row.action||row.relation_type||row.id})));
  }
  loadOptions(form.source_module,setSourceOptions);
  loadOptions(form.target_module,setTargetOptions);
  return()=>{active=false;};
 },[moduleKey,form.source_module,form.target_module]);

 function handleRelationFieldChange(key,value){
  setForm(old=>({...old,[key]:value,...(key==="source_module"?{source_id:""}:{}),...(key==="target_module"?{target_id:""}:{})}));
 }

 function startCreate(){setEditingId("");setForm(emptyForm(config));setPassword("");setError("");setNotice("");}
 async function startEdit(row){
  setEditingId(row.id);setError("");setNotice("");
  if(config.mediaType){setForm({name:row.name||"",slug:row.slug||"",description:row.description||""});setIconFile(null);return;}
  if(config.special==="user"){setForm({name:row.name||"",email:row.email||"",role:row.role?.name||"Member"});return;}
  setForm(Object.fromEntries(config.fields.map(field=>[field.key,field.type==="json"?JSON.stringify(row[field.key]??(field.defaultValue==="[]"?[]:{}),null,2):field.type==="checkbox"?Boolean(row[field.key]):displayValue(row[field.key])] )));
 }
 async function save(event){
  event.preventDefault();setBusy(true);setError("");setNotice("");
  try{
   if(config.mediaType){
    if(!editingId)throw new Error("Choose a media record to edit.");
    const payload={name:String(form.name||"").trim(),slug:String(form.slug||"").trim()||createSlug(form.name||"media"),description:String(form.description||"").trim()||null};
    if(config.mediaType==="Icon"&&iconFile){await replaceMediaAsset({mediaId:editingId,file:iconFile,fileType:"Icon",tableName:"Icon",name:payload.name,slug:payload.slug,description:payload.description});}
    else{const{error}=await supabase.from(config.table).update(payload).eq("id",editingId);if(error)throw error;}
   }else if(config.special==="user"){
    if(!editingId){
     const{data,error}=await supabase.functions.invoke("manage-users",{body:{action:"create",name:form.name,email:form.email,password,role:form.role||"Member"}});
     if(error)throw error;if(data?.error)throw new Error(data.error);
    }else{
     const{data,error}=await supabase.functions.invoke("manage-users",{body:{action:"assign-role",user_id:editingId,role:form.role}});
     if(error)throw error;if(data?.error)throw new Error(data.error);
    }
   }else{
    const payload={};
    for(const field of config.fields){
     let value=form[field.key];
     if(field.type==="json"){try{value=JSON.parse(value||"{}");}catch{throw new Error("Enter valid JSON in "+field.key+".");}}
     else if(field.type==="checkbox")value=Boolean(value);
     else value=String(value??"").trim()||null;
     if(field.key==="slug"&&!value)value=createSlug(form.name||"");
     payload[field.key]=value;
    }
    const result=editingId?await supabase.from(config.table).update(payload).eq("id",editingId).select("id").single():await supabase.from(config.table).insert(payload).select("id").single();
    if(result.error)throw result.error;
   }
   setNotice("Saved successfully.");if(config.table==="Theme")window.dispatchEvent(new Event("3b-theme-change"));if(config.table==="Language")window.dispatchEvent(new Event("3b-language-change"));startCreate();await load();
  }catch(err){setError(err.message||"The record could not be saved.");}
  finally{setBusy(false);}
 }
 async function remove(row){
  if(!window.confirm(t("Delete")+"?"))return;
  setBusy(true);setError("");setNotice("");
  try{
   if(config.special==="user"){
    const{data,error}=await supabase.functions.invoke("manage-users",{body:{action:"delete",user_id:row.id}});
    if(error)throw error;if(data?.error)throw new Error(data.error);
   }else if(config.mediaType){await deleteMediaAsset(row.id,config.mediaTable);}
   else{
    if(config.table==="Role"&&row.is_system)throw new Error("System Roles cannot be deleted.");
    if(config.table==="Region"&&row.slug==="global")throw new Error("The Global Region cannot be deleted.");
    if(config.table==="Language"&&row.is_default)throw new Error("The default Language cannot be deleted.");
    const{error}=await supabase.from(config.table).delete().eq("id",row.id);if(error)throw error;
   }
   setNotice("Deleted successfully.");if(editingId===row.id)startCreate();await load();
  }catch(err){setError(err.message||"The record could not be deleted.");}
  finally{setBusy(false);}
 }
 async function changeUserStatus(row){
  const action=row.status==="active"?"deactivate":"activate";
  setBusy(true);setError("");setNotice("");
  try{const{data,error}=await supabase.functions.invoke("manage-users",{body:{action,user_id:row.id}});if(error)throw error;if(data?.error)throw new Error(data.error);setNotice("User status updated.");await load();}
  catch(err){setError(err.message||"User status could not be updated.");}finally{setBusy(false);}
 }
 async function upload(){
  if(!file||!mediaName.trim()){setError("Name and file are required.");return;}
  setBusy(true);setError("");setNotice("");
  try{
   const fileType=config.mediaType==="Gallery"?(file.type.startsWith("image/")?"Image":file.type.startsWith("video/")?"Video":"Document"):config.mediaType;
   await uploadMediaAsset({file,fileType,tableName:config.mediaTable,name:mediaName.trim(),slug:mediaSlug||createSlug(mediaName),description:mediaDescription});
   setFile(null);setMediaName("");setMediaSlug("");setMediaDescription("");setNotice("Uploaded successfully.");await load();
  }catch(err){setError(err.message||"The file could not be uploaded.");}
  finally{setBusy(false);}
 }
 const mediaRecords=Boolean(config?.mediaType);
 const permission=config?.permission||"dashboard";
 const canCreate=config?.special==="user"?can("user","Create"):can(permission,"Create");
 const canUpdate=config?.special==="user"?can("role","AssignMember"):can(permission,"Update");
 const canDelete=config?.special==="user"?can("user","Delete"):can(permission,"Delete");
 const canDeactivate=can("user","Deactivate");
 const canUpload=mediaRecords&&can("content.media","Create")&&can("content.media","Upload");
 const title=t(config?.label||"Module");
 if(!config)return <main className="page-shell"><Card><h1>Module not found</h1><Link to="/dashboard">Dashboard</Link></Card></main>;
 if(loading)return <PageSkeleton variant="dashboard"/>;
 return <main className="page-shell module-page">
  <div className="module-page-header"><Link className="button button-quiet button-small" to="/dashboard">{t("Dashboard")}</Link><h1>{title}</h1></div>
  {error&&<Card><p className="error-message" role="alert">{error}</p></Card>}
  {notice&&<Card><p className="success-message" role="status">{notice}</p></Card>}
  {!config.readOnly&&!mediaRecords&&canCreate&&!editingId&&<button className="button button-primary button-medium" type="button" onClick={startCreate}>{t("Create record")}</button>}
  {!config.readOnly&&!mediaRecords&&((canCreate&&!editingId)||(editingId&&canUpdate))&&<Card>
   <div className="module-editor-heading"><h2>{editingId?t("Edit record"):t("Create record")}</h2>{editingId&&<button className="button button-quiet button-small" type="button" onClick={startCreate}>{t("Cancel")}</button>}</div>
   <form className="field-stack" onSubmit={save}>
    {config.special==="user"?<>
     <Field field={{key:"name",required:true}} value={form.name||""} onChange={value=>setForm(old=>({...old,name:value}))} t={t}/>
     <Field field={{key:"email",required:true,type:"email"}} value={form.email||""} onChange={value=>setForm(old=>({...old,email:value}))} t={t}/>
     <Field field={{key:"role",required:true,type:"select",options:currentRole==="Owner"?(roles.length?roles.map(item=>item.name):["Member"]).filter(name=>name!=="Owner"):["Member"]}} value={form.role||"Member"} onChange={value=>setForm(old=>({...old,role:value}))} t={t}/>
     {!editingId&&<Field field={{key:"password",required:true,type:"password"}} value={password} onChange={setPassword} t={t}/>}
    </>:moduleKey==="relation"?<RelationForm form={form} onChange={handleRelationFieldChange} sourceOptions={sourceOptions} targetOptions={targetOptions} moduleOptions={RELATION_MODULE_OPTIONS} t={t}/>:<>{config.fields.map(field=><Field key={field.key} field={field} value={form[field.key]} onChange={value=>setForm(old=>({...old,[field.key]:value}))} t={t}/>)}</>}
    <div className="action-row"><button className="button button-primary button-medium" type="submit" disabled={busy}>{t("Save")}</button>{editingId&&<button className="button button-quiet button-medium" type="button" onClick={startCreate} disabled={busy}>{t("Cancel")}</button>}</div>
   </form>
  </Card>}
  {mediaRecords&&editingId&&canUpdate&&<Card><div className="module-editor-heading"><h2>{t("Edit record")}</h2><button className="button button-quiet button-small" type="button" onClick={startCreate}>{t("Cancel")}</button></div><form className="field-stack" onSubmit={save}><Field field={{key:"name",required:true}} value={form.name||""} onChange={value=>setForm(old=>({...old,name:value}))} t={t}/><Field field={{key:"slug"}} value={form.slug||""} onChange={value=>setForm(old=>({...old,slug:value}))} t={t}/><Field field={{key:"description",type:"textarea"}} value={form.description||""} onChange={value=>setForm(old=>({...old,description:value}))} t={t}/>{config.mediaType==="Icon"&&<MediaUploader fileType="Icon" value={iconFile} onChange={setIconFile} disabled={busy}/>}<div className="action-row"><button className="button button-primary button-medium" type="submit" disabled={busy}>{t("Save")}</button><button className="button button-quiet button-medium" type="button" onClick={startCreate}>{t("Cancel")}</button></div></form></Card>}
  {canUpload&&<Card>
   <h2>{t("Upload")}</h2>
   <div className="field-stack">
    
    <Field field={{key:"name",required:true}} value={mediaName} onChange={setMediaName} t={t}/>
    <Field field={{key:"slug"}} value={mediaSlug} onChange={setMediaSlug} t={t}/>
    <Field field={{key:"description",type:"textarea"}} value={mediaDescription} onChange={setMediaDescription} t={t}/>
    <MediaUploader fileType={config.mediaType==="Gallery"?galleryType:config.mediaType} value={file} onChange={setFile} disabled={busy}/>
    <button className="button button-primary button-medium" type="button" onClick={upload} disabled={busy||!file}>{t("Upload")}</button>
   </div>
  </Card>}
  <section className="module-record-list">
   <div className="module-record-list-heading"><h2>{t("Records")}</h2><span className="muted">{rows.length}</span></div>
   {rows.length===0?<Card><p className="muted">{t("No records available.")}</p></Card>:rows.map((row,index)=><Card key={row.id||index}>
    <div className="module-record-heading">
     {config.mediaType==="Icon"&&row.signed_url?<MediaIcon src={row.signed_url} size={36}/>:config.mediaType==="Image"&&row.signed_url?<img className="module-record-thumbnail" src={row.signed_url} alt={row.name||""}/>:config.mediaType==="Video"&&row.signed_url?<VideoPlayer src={row.signed_url} muted playsInline preload="metadata"/>:null}
     {row.avatar_url&&<img className="module-record-thumbnail" src={row.avatar_url} alt={row.name||""}/>}<div><h3>{row.name||row.action||row.id}</h3><p className="muted">{row.slug||""}</p></div>
    </div>
    {config.fields?.filter(field=>!["name","slug"].includes(field.key)&&row[field.key]!==null&&row[field.key]!==undefined).map(field=><p className="module-record-field" key={field.key}><strong>{t(field.label||field.key.replaceAll("_"," "))}:</strong> {displayValue(row[field.key])}</p>)}
    {config.special==="user"&&<p className="module-record-field"><strong>{t("Role")}:</strong> {row.role?.name||"Member"}</p>}
    {!config.readOnly&&<div className="action-row">
     {config.special==="user"?<>{canUpdate&&row.role?.name!=="Owner"&&<button className="button button-quiet button-small" type="button" onClick={()=>startEdit(row)}>{t("Edit")}</button>}{canDeactivate&&row.role?.name!=="Owner"&&<button className="button button-quiet button-small" type="button" onClick={()=>changeUserStatus(row)} disabled={busy}>{t(row.status==="active"?"Deactivate":"Activate")}</button>}</>:mediaRecords&&canUpdate?<button className="button button-quiet button-small" type="button" onClick={()=>startEdit(row)}>{t("Edit")}</button>:!mediaRecords&&canUpdate&&!(config.table==="Role"&&row.is_system)&&<button className="button button-quiet button-small" type="button" onClick={()=>startEdit(row)}>{t("Edit")}</button>}
     {canDelete&&!(config.table==="Role"&&row.is_system)&&!(config.special==="user"&&row.role?.name==="Owner")&&<button className="button button-danger button-small" type="button" onClick={()=>remove(row)} disabled={busy}>{t("Delete")}</button>}
    </div>}
   </Card>)}
  </section>
 </main>;
}
export function Audit(){return <ModulePage moduleKey="audit"/>;}
export function Icon(){return <ModulePage moduleKey="icon"/>;}
export function Photo(){return <ModulePage moduleKey="photo"/>;}
export function Video(){return <ModulePage moduleKey="video"/>;}
export function Region(){return <ModulePage moduleKey="region"/>;}
export function Language(){return <ModulePage moduleKey="language"/>;}
export function Theme(){return <ModulePage moduleKey="theme"/>;}
export function Setting(){return <ModulePage moduleKey="setting"/>;}
export function Relation(){return <ModulePage moduleKey="relation"/>;}
export function ServiceCategory(){return <ModulePage moduleKey="service-category"/>;}
export function ProductCategory(){return <ModulePage moduleKey="product-category"/>;}
export function Product(){return <ModulePage moduleKey="product"/>;}
export function Workshop(){return <ModulePage moduleKey="workshop"/>;}
export function Technician(){return <ModulePage moduleKey="technician"/>;}
export function Gallery(){return <ModulePage moduleKey="gallery"/>;}
export function User(){return <ModulePage moduleKey="user"/>;}
export function Role(){return <ModulePage moduleKey="role"/>;}
export function Permission(){return <ModulePage moduleKey="permission"/>;}
