import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { createForm } from "../../component/create-form/create-form.js";
import { createListCard } from "../../component/list-card/list-card.js";

export const view = Object.freeze({"id":"4426156ae4b381b09cb1de97d7976785","name":"Role","slug":"role","order":2,"type":"Page View","parentPageId":"4426156ae4b3811ca120f9a0d69cd348","components":["4426156ae4b380b7b997f434788f4f59","4446156ae4b38134a8f0cd08c53a5fad","4486156ae4b380259988ce13a378d88e"],"accessRoles":["4486156ae4b380ff9f84c5ff9191e665"],"file":"/view/role/"});

const supabase=createClient("https://sburxeuxkrilbfppxylm.supabase.co","sb_publishable_lqGGahZ0ST267jqsI3Zelg_477szac");
let activeStage=null;
const node=(tag,className,text)=>{const e=document.createElement(tag);if(className)e.className=className;if(text!==undefined)e.textContent=String(text);return e;};
function roleFields(record={}) {
 return [
  {name:"name",label:"Name",type:"text",required:true,value:record.name||""},
  {name:"description",label:"Description",type:"textarea",value:record.description||""},
  {name:"assigned_permissions",label:"Assigned Permission",type:"checklist",options:[],value:record.assigned_permissions||[],allowAddOption:true}
 ];
}
async function authPanel(root) {
 const panel=node("section","data-crud__auth");
 const {data:{session}}=await supabase.auth.getSession();
 if(session?.user) {
  panel.append(node("span","data-crud__muted",session.user.email||"Signed in"));
  const out=node("button","","Sign out");out.type="button";out.addEventListener("click",async()=>{await supabase.auth.signOut();await render();});panel.append(out);
 } else {
  const form=createForm({fields:[{name:"email",label:"Email",type:"email",required:true},{name:"password",label:"Password",type:"password",required:true}],submitLabel:"Sign in",onSubmit:async values=>{const {error}=await supabase.auth.signInWithPassword(values);if(error)throw error;await render();}});
  const signUp=node("button","","Create account");signUp.type="button";signUp.addEventListener("click",async()=>{const v=form.getValues();const {error}=await supabase.auth.signUp({email:v.email,password:v.password});form.setStatus(error?.message||"Account created. Confirm your email if required.");});
  panel.append(form,signUp);
 }
 root.prepend(panel);
}
async function render() {
 const stage=document.querySelector("#body-shell .view-stage");if(!stage||stage.dataset.route!=="administration/role")return;activeStage=stage;
 const root=node("div","data-crud");root.append(node("h2","","Role records"));const status=node("p","data-crud__status","");root.append(status);
 try {
  const {data:{session}}=await supabase.auth.getSession();
  if(session?.user) {
   root.append(createForm({fields:roleFields(),submitLabel:"Create Role",onSubmit:async values=>{const {error}=await supabase.from("role").insert({name:String(values.name||"").trim(),description:String(values.description||"").trim(),assigned_permissions:values.assigned_permissions||[]});if(error)throw error;await render();}}));
  } else root.append(node("p","data-crud__muted","Sign in to create, edit or delete Role records."));
  const {data,error}=await supabase.from("role").select("*").order("name");if(error)throw error;
  const list=createListCard({className:"entity-record-list",items:(data||[]).map(row=>({title:row.name,content:row.description,fields:[{label:"Assigned Permission",value:row.assigned_permissions||[]}]}))});
  if(!data?.length)list.append(node("p","data-crud__muted","No Role records yet."));
  if(session?.user)[...list.children].forEach((card,index)=>{
   const row=data[index],actions=node("div","create-form__actions");
   const edit=node("button","create-form__reset","Edit");edit.type="button";edit.addEventListener("click",()=>editRole(card,row));
   const remove=node("button","create-form__reset","Delete");remove.type="button";remove.addEventListener("click",async()=>{if(!confirm("Delete this Role record?"))return;const {error}=await supabase.from("role").delete().eq("id",row.id);if(error){status.textContent=error.message;return;}await render();});
   actions.append(edit,remove);card.append(actions);
  });
  root.append(node("h2","","Saved records"),list);
  stage.replaceChildren(root);await authPanel(root);
 } catch(error){root.replaceChildren(node("p","data-crud__status","Supabase error: "+(error?.message||String(error))));stage.replaceChildren(root);await authPanel(root);}
}
function editRole(card,row) {
 const form=createForm({fields:roleFields(row),submitLabel:"Save changes",onSubmit:async values=>{const {error}=await supabase.from("role").update({name:String(values.name||"").trim(),description:String(values.description||"").trim(),assigned_permissions:values.assigned_permissions||[]}).eq("id",row.id);if(error)throw error;await render();}});
 const cancel=node("button","create-form__reset","Cancel");cancel.type="button";cancel.addEventListener("click",render);form.querySelector(".create-form__actions")?.append(cancel);card.replaceChildren(form);
}
document.addEventListener("3btechhub:view-rendered",render);
supabase.auth.onAuthStateChange(()=>{if(activeStage)render();});
render();
