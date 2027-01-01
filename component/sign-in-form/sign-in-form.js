import { createForm } from "../create-form/create-form.js";

// Sign In Form: reusable authentication input and submit component.
export function createSignInForm({supabase,onSuccess}={}) {
  const form=createForm({
    className:"component--sign-in-form",
    fields:[
      {name:"email",label:"Email",type:"email",required:true,placeholder:"name@example.com"},
      {name:"password",label:"Password",type:"password",required:true}
    ],
    submitLabel:"Sign In",
    onSubmit:async values=>{
      if(!supabase)throw new Error("Authentication service is unavailable.");
      const {data,error}=await supabase.auth.signInWithPassword({
        email:String(values.email||"").trim(),
        password:String(values.password||"")
      });
      if(error)throw error;
      form.setStatus("Signed in successfully.");
      await onSuccess?.(data.user);
    }
  });
  return form;
}
