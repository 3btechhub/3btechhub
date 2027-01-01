import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { createUserDisplayCard } from "../../component/user-display-card/user-display-card.js";

export const view = Object.freeze({"id":"4426156ae4b381a693e6ef3c679ef4a0","name":"Profile","slug":"profile","order":3,"type":"Page View","parentPageId":"4426156ae4b38174acadfb89458842f1","components":["4426156ae4b380b7b997f434788f4f59","4486156ae4b3806a91f8d69b3da48623"],"accessRoles":["4486156ae4b380ff9f84c5ff9191e665"],"file":"/view/profile/"});

const supabase=createClient("https://sburxeuxkrilbfppxylm.supabase.co","sb_publishable_lqGGahZ0ST267jqsI3Zelg_477szac");
let activeStage=null;
const node=(tag,className,text)=>{const el=document.createElement(tag);if(className)el.className=className;if(text!==undefined)el.textContent=String(text);return el;};

async function render() {
  const stage=document.querySelector("#body-shell .view-stage");
  if(!stage||stage.dataset.route!=="account/profile")return;
  activeStage=stage;
  const root=node("section","account-profile-view");
  root.append(node("h2","","Profile"));
  const {data:{session}}=await supabase.auth.getSession();
  if(session?.user) {
    root.append(createUserDisplayCard(session.user));
    const signOut=node("button","create-form__reset","Sign Out");
    signOut.type="button";
    signOut.addEventListener("click",async()=>{const {error}=await supabase.auth.signOut();if(error)root.append(node("p","data-crud__status",error.message));else window.location.hash="#/account/sign-in";});
    root.append(signOut);
  } else {
    root.append(node("p","data-crud__muted","Sign in to view your profile."));
    const link=node("a","","Sign In");
    link.href="#/account/sign-in";
    root.append(link);
  }
  stage.replaceChildren(root);
}
document.addEventListener("3btechhub:view-rendered",render);
supabase.auth.onAuthStateChange(()=>{if(activeStage)render();});
render();
