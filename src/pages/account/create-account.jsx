import React,{useState} from "react";
import {Link} from "react-router-dom";
import {Card} from "../../elements/card/index.jsx";
import {Input} from "../../elements/input/index.jsx";
import {Button} from "../../elements/button/index.jsx";
import {supabase} from "../../database/client.js";

export function CreateAccount(){
 const[name,setName]=useState(""),[email,setEmail]=useState(""),[password,setPassword]=useState(""),[confirm,setConfirm]=useState(""),[busy,setBusy]=useState(false),[error,setError]=useState(""),[notice,setNotice]=useState("");
 async function submit(event){event.preventDefault();setError("");setNotice("");if(password!==confirm){setError("Passwords do not match.");return;}if(password.length<8){setError("Use a password with at least 8 characters.");return;}if(!supabase){setError("Account creation is temporarily unavailable.");return;}setBusy(true);try{const{data,error}=await supabase.auth.signUp({email:email.trim(),password,options:{data:{name:name.trim()}}});if(error)throw error;setNotice(data.session?"Account created. You can now open your Profile.":"Account created. Check your email to confirm your account before signing in.");}catch(err){setError(err.message||"Account could not be created.");}finally{setBusy(false);}}
 return <main className="page-shell"><Card size="large" title="Create Account"><form className="field-stack" onSubmit={submit}><Input label="Name" value={name} onChange={e=>setName(e.target.value)} required/><Input label="Email" type="email" autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)} required/><Input label="Password" type="password" autoComplete="new-password" value={password} onChange={e=>setPassword(e.target.value)} required/><Input label="Confirm Password" type="password" autoComplete="new-password" value={confirm} onChange={e=>setConfirm(e.target.value)} required/>{error&&<p className="error-message" role="alert">{error}</p>}{notice&&<p className="success-message" role="status">{notice}</p>}<Button type="submit" disabled={busy}>{busy?"Creating…":"Create Account"}</Button><p className="muted">Already have an account? <Link to="/account/login">Login</Link></p></form></Card></main>;
}