import { createForm } from "../create-form/create-form.js";

// Sign Up Form: reusable account creation input and submit component.
export function createSignUpForm({supabase,onSuccess}={}) {
  const form=createForm({
    className:"component--sign-up-form",
    fields:[
      {name:"name",label:"Name",type:"text",required:true,placeholder:"Your name"},
      {name:"email",label:"Email",type:"email",required:true,placeholder:"name@example.com"},
      {name:"password",label:"Password",type:"password",required:true}
    ],
    submitLabel:"Create Account",
    onSubmit:async values=>{
      if(!supabase)throw new Error("Authentication service is unavailable.");
      const {data,error}=await supabase.auth.signUp({
        email:String(values.email||"").trim(),
        password:String(values.password||""),
        options:{data:{name:String(values.name||"").trim()}}
      });
      if(error)throw error;
      form.setStatus(data.session
        ? "Account created and signed in."
        : "Account created. Confirm your email if confirmation is enabled.");
      await onSuccess?.(data.user,data.session);
    }
  });
  return form;
}
