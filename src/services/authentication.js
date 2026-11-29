import { useEffect,useState } from "react";
import { supabase } from "../database/client.js";

export function resolveRole(user,profile){
 if(!user||!profile||profile.status!=="active")return "Visitor";
 const name=profile.role?.name;
 return typeof name==="string"&&name&&name!=="Visitor"?name:"Visitor";
}

export function useAuth(){
 const [user,setUser]=useState(null);
 const [profile,setProfile]=useState(null);
 const [role,setRole]=useState("Visitor");
 const [sessionReady,setSessionReady]=useState(!supabase);
 const [profileLoading,setProfileLoading]=useState(false);

 useEffect(()=>{
  if(!supabase){setSessionReady(true);return;}
  let active=true;
  const {data:listener}=supabase.auth.onAuthStateChange((_event,session)=>{
   if(active)setUser(session?.user||null);
  });
  supabase.auth.getSession().then(({data,error})=>{
   if(!active)return;
   if(!error)setUser(data.session?.user||null);
   setSessionReady(true);
  }).catch(()=>{
   if(active)setSessionReady(true);
  });
  return()=>{active=false;listener.subscription.unsubscribe();};
 },[]);

 useEffect(()=>{
  if(!supabase){setProfile(null);setRole("Visitor");setProfileLoading(false);return;}
  let active=true;
  if(!sessionReady){setProfileLoading(true);return()=>{active=false;};}
  if(!user){setProfile(null);setRole("Visitor");setProfileLoading(false);return()=>{active=false;};}
  setProfileLoading(true);
  supabase.from("profiles").select("id,name,email,status,role_id,role:roles!profiles_role_id_fkey(name)").eq("id",user.id).maybeSingle().then(({data,error})=>{
   if(!active)return;
   if(error||!data){setProfile(null);setRole("Visitor");}
   else{setProfile(data);setRole(resolveRole(user,data));}
   setProfileLoading(false);
  }).catch(()=>{
   if(active){setProfile(null);setRole("Visitor");setProfileLoading(false);}
  });
  return()=>{active=false;};
 },[user,sessionReady]);

 async function signOut(){
  if(supabase)await supabase.auth.signOut();
  setUser(null);setProfile(null);setRole("Visitor");
 }
 return {user,profile,role,loading:!sessionReady||profileLoading,signOut};
}

export async function signIn(email,password){
 if(!supabase)throw new Error("Authentication is not configured.");
 const {data,error}=await supabase.auth.signInWithPassword({email,password});
 if(error)throw error;
 const {data:profile,error:profileError}=await supabase.from("profiles").select("status").eq("id",data.user.id).maybeSingle();
 if(profileError||!profile||profile.status!=="active"){
  await supabase.auth.signOut();
  throw new Error("This account is inactive or has no active profile.");
 }
 return data.user;
}