import React,{useCallback,useEffect,useRef,useState} from "react";
import {PageSkeleton} from "../../../components/page-skeleton/index.jsx";
import {Card} from "../../../elements/card/index.jsx";
import {Input} from "../../../elements/input/index.jsx";
import {Button} from "../../../elements/button/index.jsx";
import {supabase} from "../../../database/client.js";
import {generateSlug} from "../../../services/records.js";

export function ProductCategoryPage(){
 const[rows,setRows]=useState([]),[name,setName]=useState(""),[slug,setSlug]=useState(""),[selected,setSelected]=useState(null),[loading,setLoading]=useState(true),[busy,setBusy]=useState(false),[error,setError]=useState(""),[notice,setNotice]=useState("");
 const slugEdited=useRef(false);
 const load=useCallback(async()=>{setLoading(true);const{data,error}=await supabase.from("Product Category").select("*").order("name");if(error)setError(error.message);else setRows(data||[]);setLoading(false);},[]);
 useEffect(()=>{load();},[load]);
 function setNameValue(value){setName(value);if(!slugEdited.current)setSlug(generateSlug(value));}
 function reset(){slugEdited.current=false;setName("");setSlug("");setSelected(null);setError("");setNotice("");}
 async function save(event){event.preventDefault();if(!name.trim()||!slug.trim()){setError("Name and Slug are required.");return;}setBusy(true);setError("");setNotice("");const payload={name:name.trim(),slug:slug.trim()};const result=selected?await supabase.from("Product Category").update(payload).eq("id",selected.id).select().single():await supabase.from("Product Category").insert(payload).select().single();if(result.error)setError(result.error.message);else{setNotice(selected?"Changes saved.":"Category created.");reset();await load();}setBusy(false);}
 function choose(row){slugEdited.current=true;setSelected(row);setName(row.name);setSlug(row.slug);setError("");setNotice("");}
 async function remove(){if(!selected||!window.confirm("Delete this product category?"))return;setBusy(true);const{error}=await supabase.from("Product Category").delete().eq("id",selected.id);if(error)setError(error.message);else{setNotice("Category deleted.");reset();await load();}setBusy(false);}
 if(loading)return <PageSkeleton variant="form"/>;
 return <main className="page-shell"><Card size="large" title="Product Category Editor"><form className="field-stack" onSubmit={save}><Input label="Name" value={name} onChange={event=>setNameValue(event.target.value)} required/><Input label="Slug" value={slug} onChange={event=>{setSlug(event.target.value);slugEdited.current=Boolean(event.target.value.trim());}} required/>{error&&<p className="error-message" role="alert">{error}</p>}{notice&&<p className="success-message" role="status">{notice}</p>}<div className="action-row"><Button type="submit" disabled={busy}>{busy?"Saving…":"Save"}</Button><Button type="button" variant="quiet" onClick={reset}>Cancel</Button><Button type="button" variant="quiet" disabled={!selected||busy} onClick={remove}>Delete</Button></div></form></Card><Card title="Product Category List Viewer">{rows.length?<div className="record-list">{rows.map(row=><button className="record-row" type="button" key={row.id} onClick={()=>choose(row)}><strong>{row.name}</strong><span>{row.slug}</span></button>)}</div>:<p>No product categories yet.</p>}</Card></main>;
}
