import React,{useEffect,useState} from "react";
import {Card} from "../elements/card/index.jsx";
import {Input} from "../elements/input/index.jsx";
import {Selector} from "../elements/selector/index.jsx";
import {Button} from "../elements/button/index.jsx";
import {useAuth} from "../services/authentication.js";
import {supabase} from "../database/client.js";
import {PageSkeleton} from "../components/page-skeleton/index.jsx";
import {LanguageSelector} from "../components/language-selector/index.jsx";
import {useLanguage} from "../services/language.js";
export function Profile(){
 const{user,profile,role}=useAuth(),{t}=useLanguage();
 const[name,setName]=useState(profile?.name||""),[avatarUrl,setAvatarUrl]=useState(""),[regionId,setRegionId]=useState("auto"),[regions,setRegions]=useState([]),[busy,setBusy]=useState(false),[loading,setLoading]=useState(true),[error,setError]=useState(""),[notice,setNotice]=useState("");
 useEffect(()=>{setName(profile?.name||"");},[profile?.name]);
 useEffect(()=>{
  let active=true;
  async function load(){
   if(!supabase||!user){setLoading(false);return;}
   const[{data:regionRows},{data:current,error:profileError}]=await Promise.all([
    supabase.from("Region").select("id,name").order("name"),
    supabase.from("profiles").select("region_id,avatar_url").eq("id",user.id).maybeSingle()
   ]);
   if(active){setRegions(regionRows||[]);if(!profileError){setRegionId(current?.region_id||"auto");setAvatarUrl(current?.avatar_url||"");}setLoading(false);}
  }
  load();return()=>{active=false;};
 },[user?.id]);
 async function save(e){
  e.preventDefault();setBusy(true);setError("");setNotice("");
  const{error}=await supabase.from("profiles").update({name,avatar_url:avatarUrl.trim()||null,region_id:regionId==="auto"?null:regionId}).eq("id",user.id);
  if(error)setError("Profile could not be updated.");else setNotice("Profile updated.");
  setBusy(false);
 }
 if(loading)return <PageSkeleton variant="profile"/>;
 return <main className="page-shell"><Card size="large" title={t("Profile")}>
  {avatarUrl&&<img src={avatarUrl} alt={t("Profile Picture")} className="profile-picture-preview"/>}
  <form className="field-stack" onSubmit={save}>
   <Input label={t("Name")} value={name} onChange={e=>setName(e.target.value)} disabled={role==="Owner"}/>
   <Input label={t("Profile Picture")} type="url" value={avatarUrl} onChange={e=>setAvatarUrl(e.target.value)}/>
   <Input label={t("Email")} value={user?.email||""} readOnly/>
   <Input label={t("Role")} value={role} readOnly/>
   <LanguageSelector/>
   <Selector label={t("Region")} options={[{value:"auto",label:t("Automatic (detected)")},...regions.map(x=>({value:x.id,label:x.name}))]} value={regionId} onChange={e=>setRegionId(e.target.value)} disabled={role==="Owner"}/>
   {role==="Owner"&&<p className="muted">The permanent Owner identity is read-only.</p>}
   {error&&<p className="error-message">{error}</p>}{notice&&<p className="success-message">{notice}</p>}
   <Button type="submit" disabled={busy}>{busy?t("Saving…"):t("Save")}</Button>
  </form>
 </Card></main>;
}
