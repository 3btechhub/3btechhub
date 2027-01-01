import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { createSignUpForm } from "../../component/sign-up-form/sign-up-form.js";

export const view = Object.freeze({"id":"4426156ae4b38142b375fa9db4b18866","name":"Sign Up","slug":"sign-up","order":2,"type":"Page View","parentPageId":"4426156ae4b38174acadfb89458842f1","components":["4426156ae4b380b7b997f434788f4f59","4486156ae4b380cb8a9bcede936181c0"],"accessRoles":["4486156ae4b380ff9f84c5ff9191e665","4486156ae4b380ef9b46e9dccda26fe9"],"file":"/view/sign-up/"});

const supabase=createClient("https://sburxeuxkrilbfppxylm.supabase.co","sb_publishable_lqGGahZ0ST267jqsI3Zelg_477szac");
let activeStage=null;
const node=(tag,className,text)=>{const el=document.createElement(tag);if(className)el.className=className;if(text!==undefined)el.textContent=String(text);return el;};

async function render() {
  const stage=document.querySelector("#body-shell .view-stage");
  if(!stage||stage.dataset.route!=="account/sign-up")return;
  activeStage=stage;
  const root=node("section","account-auth-view");
  root.append(node("h2","","Create Account"));
  const {data:{session}}=await supabase.auth.getSession();
  if(session?.user) {
    root.append(node("p","data-crud__muted","You are already signed in."));
    const link=node("a","","Open Profile");
    link.href="#/account/profile";
    root.append(link);
  } else {
    root.append(createSignUpForm({supabase,onSuccess:(user,session)=>{if(session)window.location.hash="#/account/profile";}}));
  }
  stage.replaceChildren(root);
}
document.addEventListener("3btechhub:view-rendered",render);
supabase.auth.onAuthStateChange(()=>{if(activeStage)render();});
render();
