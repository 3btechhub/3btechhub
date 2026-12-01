import React,{useState} from "react";
import {Link,useLocation,useNavigate} from "react-router-dom";
import {signIn} from "../../services/authentication.js";
import {supabase} from "../../database/client.js";
import {Card} from "../../elements/card/index.jsx";
import {Input} from "../../elements/input/index.jsx";
import {Button} from "../../elements/button/index.jsx";
import {Form} from "../../elements/form/index.jsx";

import {useLanguage} from "../../services/language.js";
export function Login(){
 const[email,setEmail]=useState(""),[password,setPassword]=useState(""),[error,setError]=useState(""),[busy,setBusy]=useState(false),location=useLocation(),navigate=useNavigate(),{t}=useLanguage();
 async function submit(e){e.preventDefault();setError("");setBusy(true);try{const user=await signIn(email,password);const{data:profile,error:profileError}=await supabase.from("profiles").select("role:roles(name)").eq("id",user.id).single();if(profileError)throw profileError;const role=profile.role?.name||"Visitor",requested=location.state?.from;if(role==="Visitor")navigate("/home/overview",{replace:true});else if(requested?.startsWith("/dashboard")&&!["Owner","Admin"].includes(role))navigate("/account/profile",{replace:true});else navigate(requested||"/account/profile",{replace:true});}catch(err){setError(err.message==="Invalid login credentials"?"Login failed. Check your email and password.":err.message||"Login failed. Check your email and password.");}finally{setBusy(false);}}
 return <main className="page-shell"><Card size="large"><h1>{t("Login")}</h1><Form className="field-stack" onSubmit={submit} error={error} loading={busy}><Input label={t("Email")} type="email" autoComplete="username" required value={email} onChange={e=>setEmail(e.target.value)}/><Input label={t("Password")} type="password" autoComplete="current-password" required value={password} onChange={e=>setPassword(e.target.value)}/><Button type="submit" disabled={busy}>{busy?t("Signing in…"):t("Login")}</Button><p className="muted">{t("Create Account")}? <Link to="/account/create">{t("Create Account")}</Link></p></Form></Card></main>;
}