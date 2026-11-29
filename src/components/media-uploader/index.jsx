import React,{useEffect,useState} from "react";
const rules={Image:{accept:".jpg,.jpeg,.jpe,.png,.webp,.gif,.avif,.heic,.heif,.bmp,.tif,.tiff",max:5*1024*1024,label:"JPG, JPEG, PNG, WebP, GIF, AVIF, HEIC/HEIF, BMP or TIFF — max 5 MB"},Video:{accept:".mp4,.webm",max:25*1024*1024,label:"MP4 or WebM — max 25 MB"},Icon:{accept:".svg,.png,.webp",max:1024*1024,label:"SVG, PNG or WebP — max 1 MB"},Document:{accept:".pdf",max:10*1024*1024,label:"PDF — max 10 MB"}};
function readFileIntoMemory(file){
 return new Promise((resolve,reject)=>{
  const reader=new FileReader();
  reader.onerror=()=>reject(new Error("The selected file could not be read. Please choose a file stored on this device and try again."));
  reader.onabort=()=>reject(new Error("File reading was interrupted. Please select the file again."));
  reader.onload=()=>{
   if(!(reader.result instanceof ArrayBuffer)||reader.result.byteLength===0){reject(new Error("The selected file is empty or unavailable. Please select it again."));return;}
   try{resolve(new File([reader.result],file.name,{type:file.type,lastModified:file.lastModified}));}
   catch{reject(new Error("The selected file could not be prepared for upload. Please select it again."));}
  };
  reader.readAsArrayBuffer(file);
 });
}
async function hasValidSignature(file,kind,extension){
 const bytes=new Uint8Array(await file.slice(0,32).arrayBuffer()),ascii=(a,b)=>new TextDecoder().decode(bytes.slice(a,b));
 if(kind==="Image"){
  if(extension==="jpg"||extension==="jpeg")return bytes[0]===0xff&&bytes[1]===0xd8&&bytes[2]===0xff;
  if(extension==="png")return bytes[0]===0x89&&ascii(1,4)==="PNG";
  if(extension==="webp")return ascii(0,4)==="RIFF"&&ascii(8,12)==="WEBP";
  if(extension==="gif")return ["GIF87a","GIF89a"].includes(ascii(0,6));
  if(extension==="avif")return ascii(4,8)==="ftyp"&&["avif","avis","mif1","msf1"].includes(ascii(8,12));
  if(extension==="heic"||extension==="heif")return ascii(4,8)==="ftyp"&&["heic","heix","hevc","hevx","mif1","msf1"].includes(ascii(8,12));
  if(extension==="bmp")return ascii(0,2)==="BM";
  if(extension==="tif"||extension==="tiff")return (bytes[0]===0x49&&bytes[1]===0x49&&bytes[2]===0x2a&&bytes[3]===0)||(bytes[0]===0x4d&&bytes[1]===0x4d&&bytes[2]===0&&bytes[3]===0x2a);
 }
 if(kind==="Video"){
  if(extension==="mp4")return ascii(4,8)==="ftyp";
  if(extension==="webm")return bytes[0]===0x1a&&bytes[1]===0x45&&bytes[2]===0xdf&&bytes[3]===0xa3;
 }
 if(kind==="Icon"){
  if(extension==="png")return bytes[0]===0x89&&ascii(1,4)==="PNG";
  if(extension==="webp")return ascii(0,4)==="RIFF"&&ascii(8,12)==="WEBP";
  if(extension==="svg"){const head=new TextDecoder().decode(await file.slice(0,4096).arrayBuffer()).replace(/^\uFEFF/,"").trim();return /^(?:<\?xml[^>]*>\s*)?(?:<!--[\s\S]*?-->\s*)*<svg(?:\s|>)/i.test(head);}
 }
 if(kind==="Document"&&extension==="pdf")return ascii(0,5)==="%PDF-";
 return false;
}
export function MediaUploader({fileType="Image",value=null,onChange,disabled=false}){
 const[preview,setPreview]=useState(""),[error,setError]=useState(""),[checking,setChecking]=useState(false);
 useEffect(()=>{if(!value||!value.type?.startsWith("image/")){setPreview("");return;}const url=URL.createObjectURL(value);setPreview(url);return()=>URL.revokeObjectURL(url);},[value]);
 const rule=rules[fileType]||rules.Image;
 async function choose(event){
  const input=event.currentTarget,selectedFile=input.files?.[0]||null;setError("");
  if(!selectedFile){onChange?.(null);return;}
  if(selectedFile.size>rule.max){setError("Selected file exceeds the maximum allowed size.");onChange?.(null);input.value="";return;}
  const extension=selectedFile.name.split(".").pop()?.toLowerCase()||"",allowed=rule.accept.split(",").map(item=>item.replace(".",""));
  if(!allowed.includes(extension)){setError("This file type is not allowed.");onChange?.(null);input.value="";return;}
  setChecking(true);
  try{
   // Snapshot temporary Android photo/document-provider references while the picker grant is active.
   const file=await readFileIntoMemory(selectedFile);
   if(!(await hasValidSignature(file,fileType,extension)))throw new Error("File content does not match the selected file type.");
   onChange?.(file);
  }catch(err){setError(err.message||"File validation failed.");onChange?.(null);input.value="";}
  finally{setChecking(false);}
 }
 return <div className="field-stack"><label className="field-label" htmlFor="media-file-picker">File Picker</label><input id="media-file-picker" type="file" accept={rule.accept} disabled={disabled||checking} onChange={choose}/><small className="muted">{checking?"Reading and checking file…":rule.label}</small>{preview&&<img className="media-preview" src={preview} alt="Selected file preview"/>}{value&&<small>{value.name} · {(value.size/1024).toFixed(1)} KB</small>}{error&&<p className="error-message" role="alert">{error}</p>}</div>;
}
