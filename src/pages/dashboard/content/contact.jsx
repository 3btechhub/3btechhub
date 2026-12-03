import React,{useCallback,useEffect,useState} from "react";
import {PageSkeleton} from "../../../components/page-skeleton/index.jsx";
import {Card} from "../../../elements/card/index.jsx";
import {Input} from "../../../elements/input/index.jsx";
import {Button} from "../../../elements/button/index.jsx";
import {supabase} from "../../../database/client.js";

export function ContactPage(){
 const[rows,setRows]=useState([]),[type,setType]=useState(""),[name,setName]=useState(""),[value,setValue]=useState(""),[selected,setSelected]=useState(null),[loading,setLoading]=useState(true),[busy,setBusy]=useState(false),[error,setError]=useState(""),[notice,setNotice]=useState("");
 const load=useCallback(async()=>{setLoading(true);const{data,error}=await supabase.from("Contact").select("*").order("type").order("name");if(error)setError(error.message);else setRows(data||[]);setLoading(false);},[]);
 useEffect(()=>{load();},[load]);
 function reset(){setType("");setName("");setValue("");setSelected(null);setError("");setNotice("");}
 function choose(row){setSelected(row);setType(row.type||"");setName(row.name||"");setValue(row.value||"");setError("");setNotice("");}
 async function save(event){event.preventDefault();if(!type.trim()||!name.trim()){setError("Type and Name are required.");return;}setBusy(true);setError("");setNotice("");const payload={type:type.trim(),name:name.trim(),value:value.trim()||null};const result=selected?await supabase.from("Contact").update(payload).eq("id",selected.id).select().single():await supabase.from("Contact").insert(payload).select().single();if(result.error)setError(result.error.message);else{setNotice(selected?"Changes saved.":"Contact created.");reset();await load();}setBusy(false);}
 async function remove(){if(!selected||!window.confirm("Delete this contact record?"))return;setBusy(true);const{error}=await supabase.from("Contact").delete().eq("id",selected.id);if(error)setError(error.message);else{setNotice("Contact deleted.");reset();await load();}setBusy(false);}
 if(loading)return <PageSkeleton variant="form"/>;
 return <main className="page-shell"><Card size="large" title="Contact Editor"><form className="field-stack" onSubmit={save}><Input label="Type" value={type} onChange={event=>setType(event.target.value)} required/><Input label="Name" value={name} onChange={event=>setName(event.target.value)} required/><Input label="Value" value={value} onChange={event=>setValue(event.target.value)}/>{error&&<p className="error-message" role="alert">{error}</p>}{notice&&<p className="success-message" role="status">{notice}</p>}<div className="action-row"><Button type="submit" disabled={busy}>{busy?"Saving…":"Save"}</Button><Button type="button" variant="quiet" onClick={reset}>Cancel</Button><Button type="button" variant="quiet" disabled={!selected||busy} onClick={remove}>Delete</Button></div></form></Card><Card title="Contact List Viewer">{rows.length?<div className="record-list">{rows.map(row=><button className="record-row" type="button" key={row.id} onClick={()=>choose(row)}><strong>{row.name}</strong><span>{row.type} · {row.value||"—"}</span></button>)}</div>:<p>No contact records yet.</p>}</Card></main>;
}
