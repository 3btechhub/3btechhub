import React,{useCallback,useEffect,useState} from "react";
import {Card} from "../../../elements/card/index.jsx";
import {Input} from "../../../elements/input/index.jsx";
import {Button} from "../../../elements/button/index.jsx";
import {PageSkeleton} from "../../../components/page-skeleton/index.jsx";
import {supabase} from "../../../database/client.js";
import {generateSlug} from "../../../services/records.js";

export function ProductCategoryPage(){
 const[rows,setRows]=useState([]),[id,setId]=useState(null),[name,setName]=useState(""),[slug,setSlug]=useState(""),[manualSlug,setManualSlug]=useState(false),[loading,setLoading]=useState(true),[busy,setBusy]=useState(false),[error,setError]=useState(""),[notice,setNotice]=useState("");
 const load=useCallback(async()=>{setLoading(true);const{data,error}=await supabase.from("Product Category").select("*").order("name");if(error)setError(error.message);else setRows(data||[]);setLoading(false);},[]);
 useEffect(()=>{load();},[load]);
 function reset(){setId(null);setName("");setSlug("");setManualSlug(false);setError("");setNotice("");}
 async function save(e){e.preventDefault();setBusy(true);setError("");setNotice("");try{if(!name.trim())throw new Error("Name is required.");const value=slug.trim()||generateSlug(name);const result=id?await supabase.from("Product Category").update({name:name.trim(),slug:value,updated_at:new Date().toISOString()}).eq("id",id).select().single():await supabase.from("Product Category").insert({name:name.trim(),slug:value}).select().single();if(result.error)throw result.error;setNotice("Product Category saved.");reset();await load();}catch(err){setError(err.message||"Product Category could not be saved.");}setBusy(false);}
 async function remove(){if(!id||!window.confirm("Delete this Product Category?"))return;setBusy(true);const{error}=await supabase.from("Product Category").delete().eq("id",id);if(error)setError(error.message);else{setNotice("Product Category deleted.");reset();await load();}setBusy(false);}
 if(loading)return <PageSkeleton variant="form"/>;
 return <main className="page-shell"><Card size="large" title="Product Category" iconName="section-related-products"><form className="field-stack" onSubmit={save}><Input label="Name" value={name} onChange={e=>{setName(e.target.value);if(!manualSlug)setSlug(generateSlug(e.target.value));}} required/><Input label="Slug" value={slug} onChange={e=>{setSlug(e.target.value);setManualSlug(Boolean(e.target.value.trim()));}} required/>{error&&<p className="error-message" role="alert">{error}</p>}{notice&&<p className="success-message" role="status">{notice}</p>}<div className="action-row"><Button type="submit" disabled={busy}>Save</Button><Button type="button" variant="quiet" onClick={reset}>Cancel</Button><Button type="button" variant="quiet" disabled={!id||busy} onClick={remove}>Delete</Button></div></form></Card><Card title="Product Category List Viewer" iconName="related-products-list-viewer">{rows.length?<div className="record-list">{rows.map(row=><button className="record-row" key={row.id} type="button" onClick={()=>{setId(row.id);setName(row.name);setSlug(row.slug);setManualSlug(true);setError("");setNotice("");}}><strong>{row.name}</strong><span>{row.slug}</span></button>)}</div>:<p>No records yet.</p>}</Card></main>;
}