export function createAuthActions({getAuthClient,getSession,setSession,setAuthMessage,getAuthMessage,render}){
 const setFormMessage=(formId,message)=>{const target=document.getElementById(formId+"-message");if(target)target.textContent=message||"";};
 async function handleAuthSubmit(event){
  event.preventDefault();const form=event.currentTarget,client=getAuthClient();
  if(!client?.auth){setFormMessage(form.id,"Authentication is not connected. Configure the Supabase client before using account actions.");return;}
  if(!form.reportValidity())return;
  const values=Object.fromEntries(new FormData(form).entries()),submitButton=form.querySelector('button[type="submit"]');
  if(submitButton){submitButton.disabled=true;submitButton.setAttribute("aria-busy","true");}
  setFormMessage(form.id,"Please wait…");
  try{
   if(form.id==="sign-in-form"){const{error}=await client.auth.signInWithPassword({email:values.email,password:values.password});if(error)throw error;setAuthMessage("");location.hash="#/account";}
   else{const{data,error}=await client.auth.signUp({email:values.email,password:values.password,options:{data:{full_name:values.name}}});if(error)throw error;if(data?.session){setSession(data.session);setAuthMessage("");location.hash="#/account";}else{setFormMessage(form.id,"Registration submitted. Check your email and complete verification before signing in.");form.reset();}}
  }catch(error){setFormMessage(form.id,error.message||"Authentication failed.");}
  finally{if(submitButton){submitButton.disabled=false;submitButton.removeAttribute("aria-busy");}}
 }
 async function handleSignOut(){
  const client=getAuthClient(),message=document.getElementById("profile-message");
  if(!client?.auth){if(message)message.textContent="Authentication is not connected.";return;}
  const button=document.getElementById("sign-out-button");if(button){button.disabled=true;button.setAttribute("aria-busy","true");}
  try{const{error}=await client.auth.signOut();if(error)throw error;setSession(null);location.hash="#/account?layout=sign-in-layout";render();}
  catch(error){if(message)message.textContent=error.message||"Unable to sign out. Try again.";if(button){button.disabled=false;button.removeAttribute("aria-busy");}}
 }
 return {handleAuthSubmit,handleSignOut,setFormMessage};
}
