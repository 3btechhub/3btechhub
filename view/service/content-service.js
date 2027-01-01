import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { createForm, slugify } from "../../component/create-form/create-form.js";
import { createDisplayCard } from "../../component/display-card/display-card.js";

export const view = Object.freeze({"id":"4426156ae4b381af8d16ea30c9c1d8a5","name":"Service","slug":"service","order":1,"type":"Page View","parentPageId":"4426156ae4b381d7a26efb1c7a98ea37","components":["4426156ae4b380b7b997f434788f4f59","4446156ae4b38134a8f0cd08c53a5fad","4486156ae4b380259988ce13a378d88e"],"accessRoles":["4486156ae4b380ff9f84c5ff9191e665"],"file":"/view/service/"});

const supabase = createClient("https://sburxeuxkrilbfppxylm.supabase.co","sb_publishable_lqGGahZ0ST267jqsI3Zelg_477szac");
let activeStage = null;
let lookups = {regions:[],roles:[]};

const node = (tag, className, text) => {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = String(text);
  return element;
};

async function authPanel(root) {
  const panel = node("section","data-crud__auth");
  const {data:{session}} = await supabase.auth.getSession();
  if (session?.user) {
    panel.append(node("span","data-crud__muted",session.user.email || "Signed in"));
    const signOut = node("button","","Sign out");
    signOut.type = "button";
    signOut.addEventListener("click",async()=>{await supabase.auth.signOut();await render();});
    panel.append(signOut);
  } else {
    const form = createForm({
      fields:[
        {name:"email",label:"Email",type:"email",required:true},
        {name:"password",label:"Password",type:"password",required:true}
      ],
      submitLabel:"Sign in",
      onSubmit:async values=>{
        const {error}=await supabase.auth.signInWithPassword(values);
        if(error)throw error;
        await render();
      }
    });
    const signUp = node("button","","Create account");
    signUp.type="button";
    signUp.addEventListener("click",async()=>{
      const values=form.getValues();
      const {error}=await supabase.auth.signUp({email:values.email,password:values.password});
      form.setStatus(error?.message || "Account created. Confirm your email if confirmation is enabled.");
    });
    panel.append(form,signUp);
  }
  root.prepend(panel);
}

async function getOptions(table) {
  const {data,error}=await supabase.from(table).select("id,name").order("name");
  if(error)throw error;
  return (data||[]).map(row=>({value:row.name,label:row.name}));
}

function serviceFields(lookups,record={}) {
  return [
    {name:"name",label:"Name",type:"text",required:true,value:record.name||""},
    {name:"description",label:"Description",type:"textarea",value:record.description||""},
    {name:"slug",label:"Slug",type:"slug",sourceField:"name",required:true,value:record.slug||""},
    {name:"region",label:"Region",type:"checklist",options:lookups.regions,value:record.region||[],allowAddOption:true},
    {name:"role",label:"Role",type:"checklist",options:lookups.roles,value:record.role||[],allowAddOption:true}
  ];
}

async function render() {
  const stage=document.querySelector("#body-shell .view-stage");
  if(!stage || stage.dataset.route!=="content/service")return;
  activeStage=stage;
  const root=node("div","data-crud");
  root.append(node("h2","","Service records"));
  const status=node("p","data-crud__status","");
  root.append(status);
  try {
    const {data:{session}}=await supabase.auth.getSession();
    const isOwner=session?.user?.app_metadata?.role==="Owner";
    if(isOwner) {
      const [regions,roles]=await Promise.all([getOptions("region"),getOptions("role")]);
      lookups={regions,roles};
      const form=createForm({
        fields:serviceFields(lookups),
        submitLabel:"Create Service",
        resetLabel:"Clear",
        onSubmit:async values=>{
          const {data:{session:activeSession}}=await supabase.auth.getSession();
          if(activeSession?.user?.app_metadata?.role!=="Owner")throw new Error("Owner permission is required to create a Service record.");
          const record={
            name:String(values.name||"").trim(),
            slug:slugify(values.slug),
            description:String(values.description||"").trim(),
            region:values.region||[],
            role:values.role||[]
          };
          if(!record.name || !record.slug)throw new Error("Name and Slug are required.");
          const {error}=await supabase.from("service").insert(record);
          if(error)throw error;
          await render();
        }
      });
      root.append(form);
    }

    const {data:records,error}=await supabase.from("service").select("*").order("created_at",{ascending:false});
    if(error)throw error;
    const list=node("div","service-list");
    (records||[]).forEach(record=>{
      list.append(createDisplayCard({
        className:"service-list__card",
        title:record.name,
        content:record.description,
        fields:[
          {label:"Slug",value:record.slug},
          {label:"Region",value:record.region||[]},
          {label:"Role",value:record.role||[]}
        ]
      }));
    });
    if(!records?.length)list.append(node("p","data-crud__muted","No Service records yet."));
    if(isOwner && records?.length) {
      [...list.children].forEach((card,index)=>{
        const record=records[index];
        const actions=node("div","create-form__actions");
        const edit=node("button","create-form__reset","Edit");
        edit.type="button";
        edit.addEventListener("click",()=>editService(card,record,lookups));
        const remove=node("button","create-form__reset","Delete");
        remove.type="button";
        remove.addEventListener("click",async()=>{
          if(!window.confirm("Delete this Service record?"))return;
          const {error}=await supabase.from("service").delete().eq("id",record.id);
          if(error){status.textContent=error.message;return;}
          await render();
        });
        actions.append(edit,remove);
        card.append(actions);
      });
    }
    root.append(node("h2","","Saved services"),list);
    stage.replaceChildren(root);
    if(session?.user)await authPanel(root);
    else await authPanel(root);
  } catch(error) {
    root.replaceChildren(node("p","data-crud__status","Supabase error: "+(error?.message||String(error))));
    stage.replaceChildren(root);
    await authPanel(root);
  }
}

async function editService(card,record,lookups) {
  const form=createForm({
    fields:serviceFields(lookups,record),
    submitLabel:"Save changes",
    onSubmit:async values=>{
      const update={
        name:String(values.name||"").trim(),
        slug:slugify(values.slug),
        description:String(values.description||"").trim(),
        region:values.region||[],
        role:values.role||[]
      };
      const {error}=await supabase.from("service").update(update).eq("id",record.id);
      if(error)throw error;
      await render();
    }
  });
  const cancel=node("button","create-form__reset","Cancel");
  cancel.type="button";
  cancel.addEventListener("click",render);
  form.querySelector(".create-form__actions")?.append(cancel);
  card.replaceChildren(form);
}

window.addEventListener("3btechhub:view-rendered",render);
supabase.auth.onAuthStateChange(()=>{if(activeStage)render();});
render();
