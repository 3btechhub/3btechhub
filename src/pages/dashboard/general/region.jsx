import React,{useCallback,useEffect,useState} from "react";
import {Card} from "../../../elements/card/index.jsx";
import {Input} from "../../../elements/input/index.jsx";
import {Button} from "../../../elements/button/index.jsx";
import {PageSkeleton} from "../../../components/page-skeleton/index.jsx";
import {supabase} from "../../../database/client.js";
import {generateSlug} from "../../../services/records.js";
export function RegionPage(){
 const[rows,setRows]=useState([]),[id,setId]=useState(null),[name,setName]=useState(""),[slug,setSlug]=useState(""),[loading,setLoading]=useState(true),[busy,setBusy]=useState(false),[error,setError]=useState(""),[notice,setNotice]=useState("");
 const load=useCallback(async()=>{setLoading(true);const{data,error}=await supabase.from("Region").select("*").order("name");if(error)setError(error.message);else setRows(data||[]);setLoading(false);},[]);
 useEffect(()=>{load();},[load]);
 function reset(){setId(null);setName("");setSlug("");setError("");setNotice("");}
 async function save(e){e.preventDefault();setBusy(true);setError("");try{if(!name.trim()||!slug.trim())throw new Error("Name and Slug are required.");const result=id?await supabase.from("Region").update({name,slug}).eq("id",id).select().single():await supabase.from("Region").insert({name,slug}).select().single();if(result.error)throw result.error;setNotice("Region saved.");reset();await load();}catch(e){setError(e.message||"Region could not be saved.");}setBusy(false);}
 async function remove(){if(!id||!window.confirm("Delete this Region?"))return;setBusy(true);const{error}=await supabase.from("Region").delete().eq("id",id);if(error)setError(error.message);else{setNotice("Region deleted.");reset();await load();}setBusy(false);}
 if(loading)return <PageSkeleton variant="form"/>;
 return <main className="page-shell"><Card size="large" title="Region"><form className="field-stack" onSubmit={save}><Input label="Name" value={name} onChange={e=>{setName(e.target.value);if(!id)setSlug(generateSlug(e.target.value));}} required/><Input label="Slug" value={slug} onChange={e=>setSlug(e.target.value)} required/>{error&&<p className="error-message">{error}</p>}{notice&&<p className="success-message">{notice}</p>}<div className="action-row"><Button type="submit" disabled={busy}>Save</Button><Button type="button" variant="quiet" onClick={reset}>Cancel</Button><Button type="button" variant="quiet" disabled={!id||busy} onClick={remove}>Delete</Button></div></form></Card><Card title="Region List">{rows.map(x=><button className="record-row" key={x.id} type="button" onClick={()=>{setId(x.id);setName(x.name);setSlug(x.slug);setNotice("");setError("");}}><strong>{x.name}</strong><span>{x.slug}</span></button>)}</Card></main>;
}