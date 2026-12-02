import React,{useCallback,useEffect,useState} from "react";
import {Card} from "../../../elements/card/index.jsx";
import {Input} from "../../../elements/input/index.jsx";
import {Button} from "../../../elements/button/index.jsx";
import {PageSkeleton} from "../../../components/page-skeleton/index.jsx";
import {supabase} from "../../../database/client.js";
import {generateSlug} from "../../../services/records.js";

export function RegionPage(){
 const[rows,setRows]=useState([]),[id,setId]=useState(null),[name,setName]=useState(""),[slug,setSlug]=useState(""),[parentId,setParentId]=useState(""),[loading,setLoading]=useState(true),[busy,setBusy]=useState(false),[error,setError]=useState(""),[notice,setNotice]=useState("");
 const load=useCallback(async()=>{setLoading(true);setError("");const{data,error}=await supabase.from("Region").select("id,name,slug,parent_id").order("name");if(error)setError(error.message);else setRows(data||[]);setLoading(false);},[]);
 useEffect(()=>{load();},[load]);
 function reset(){setId(null);setName("");setSlug("");setParentId("");setError("");}
 function isDescendant(candidateId,ancestorId){const children=rows.filter(row=>row.parent_id===ancestorId);return children.some(child=>child.id===candidateId||isDescendant(candidateId,child.id));}
 async function save(e){e.preventDefault();setBusy(true);setError("");setNotice("");try{if(!name.trim()||!slug.trim())throw new Error("Name and Slug are required.");if(parentId===id)throw new Error("A Region cannot be its own parent.");if(id&&parentId&&isDescendant(parentId,id))throw new Error("A child Region cannot be selected as its own ancestor.");const payload={name:name.trim(),slug:slug.trim(),parent_id:parentId||null};const result=id?await supabase.from("Region").update(payload).eq("id",id).select().single():await supabase.from("Region").insert(payload).select().single();if(result.error)throw result.error;reset();setNotice("Region saved.");await load();}catch(e){setError(e.message||"Region could not be saved.");}setBusy(false);}
 async function remove(){if(!id||!window.confirm("Delete this Region? Child Regions will become top-level Regions."))return;setBusy(true);const{error}=await supabase.from("Region").delete().eq("id",id);if(error)setError(error.message);else{setNotice("Region deleted.");reset();await load();}setBusy(false);}
 if(loading)return <PageSkeleton variant="form"/>;
 const availableParents=rows.filter(row=>row.id!==id);
 return <main className="page-shell"><Card size="large" title="Region"><form className="field-stack" onSubmit={save}><Input label="Name" value={name} onChange={e=>{setName(e.target.value);if(!id)setSlug(generateSlug(e.target.value));}} required/><Input label="Slug" value={slug} onChange={e=>setSlug(e.target.value)} required/><label className="field-stack"><span className="field-label">Parent Region</span><select className="input input-medium" value={parentId} onChange={e=>setParentId(e.target.value)}><option value="">No parent (top-level Region)</option>{availableParents.map(row=><option key={row.id} value={row.id}>{row.name}</option>)}</select></label>{error&&<p className="error-message" role="alert">{error}</p>}{notice&&<p className="success-message" role="status">{notice}</p>}<div className="action-row"><Button type="submit" disabled={busy}>Save</Button><Button type="button" variant="quiet" onClick={reset}>Cancel</Button><Button type="button" variant="quiet" disabled={!id||busy} onClick={remove}>Delete</Button></div></form></Card><Card title="Region List">{rows.map(row=><button className="record-row" key={row.id} type="button" onClick={()=>{setId(row.id);setName(row.name);setSlug(row.slug);setParentId(row.parent_id||"");setNotice("");setError("");}}><strong>{row.name}</strong><span>{row.parent_id?rows.find(parent=>parent.id===row.parent_id)?.name||"Parent Region":"Top-level Region"} · {row.slug}</span></button>)}</Card></main>;
}
