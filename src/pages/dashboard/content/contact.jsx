import React,{useCallback,useEffect,useState} from "react";
import {Card} from "../../../elements/card/index.jsx";
import {Input} from "../../../elements/input/index.jsx";
import {Button} from "../../../elements/button/index.jsx";
import {PageSkeleton} from "../../../components/page-skeleton/index.jsx";
import {supabase} from "../../../database/client.js";

export function ContactPage(){
 const[rows,setRows]=useState([]),[id,setId]=useState(null),[type,setType]=useState("Phone"),[name,setName]=useState(""),[value,setValue]=useState(""),[loading,setLoading]=useState(true),[busy,setBusy]=useState(false),[error,setError]=useState(""),[notice,setNotice]=useState("");
 const load=useCallback(async()=>{setLoading(true);const{data,error}=await supabase.from("Contact").select("*").order("type").order("name");if(error)setError(error.message);else setRows(data||[]);setLoading(false);},[]);
 useEffect(()=>{load();},[load]);
 function reset(){setId(null);setType("Phone");setName("");setValue("");setError("");setNotice("");}
 async function save(e){e.preventDefault();setBusy(true);setError("");setNotice("");try{if(!type.trim()||!name.trim())throw new Error("Type and Name are required.");const payload={type:type.trim(),name:name.trim(),value:value.trim()||null,updated_at:new Date().toISOString()};const result=id?await supabase.from("Contact").update(payload).eq("id",id).select().single():await supabase.from("Contact").insert(payload).select().single();if(result.error)throw result.error;setNotice("Contact saved.");reset();await load();}catch(err){setError(err.message||"Contact could not be saved.");}setBusy(false);}
 async function remove(){if(!id||!window.confirm("Delete this Contact?"))return;setBusy(true);const{error}=await supabase.from("Contact").delete().eq("id",id);if(error)setError(error.message);else{setNotice("Contact deleted.");reset();await load();}setBusy(false);}
 if(loading)return <PageSkeleton variant="form"/>;
 return <main className="page-shell"><Card size="large" title="Contact" iconName="dash-contact"><form className="field-stack" onSubmit={save}><Input label="Type" value={type} onChange={e=>setType(e.target.value)} required/><Input label="Name" value={name} onChange={e=>setName(e.target.value)} required/><Input label="Value" value={value} onChange={e=>setValue(e.target.value)}/>{error&&<p className="error-message" role="alert">{error}</p>}{notice&&<p className="success-message" role="status">{notice}</p>}<div className="action-row"><Button type="submit" disabled={busy}>Save</Button><Button type="button" variant="quiet" onClick={reset}>Cancel</Button><Button type="button" variant="quiet" disabled={!id||busy} onClick={remove}>Delete</Button></div></form></Card><Card title="Contact List Viewer" iconName="contact-list-viewer">{rows.length?<div className="record-list">{rows.map(row=><button className="record-row" key={row.id} type="button" onClick={()=>{setId(row.id);setType(row.type);setName(row.name);setValue(row.value||"");setError("");setNotice("");}}><strong>{row.name}</strong><span>{row.type}{row.value?" · "+row.value:""}</span></button>)}</div>:<p>No records yet.</p>}</Card></main>;
}