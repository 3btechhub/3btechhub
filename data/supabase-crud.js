import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const supabase = createClient(
  "https://sburxeuxkrilbfppxylm.supabase.co",
  "sb_publishable_lqGGahZ0ST267jqsI3Zelg_477szac"
);

const css = `
.data-crud { display:grid; gap:1rem; width:100%; min-width:0; }
.data-crud__auth,.data-crud__form,.data-crud__record { background:var(--color-surface, #f8fafc); border:1px solid var(--color-border, #e2e8f0); border-radius:var(--radius-md, .5rem); padding:1rem; min-width:0; }
.data-crud__form-grid { display:grid; grid-template-columns:repeat(auto-fit,minmax(min(100%,220px),1fr)); gap:.8rem; }
.data-crud label { display:grid; gap:.35rem; font-weight:600; min-width:0; }
.data-crud input,.data-crud textarea,.data-crud select { width:100%; min-width:0; box-sizing:border-box; padding:.65rem .75rem; border:1px solid var(--color-border-strong,#cbd5e1); border-radius:var(--radius-sm,.25rem); background:var(--color-background,#fff); color:var(--color-text-primary,#0f172a); font:inherit; }
.data-crud textarea { min-height:5rem; resize:vertical; }
.data-crud__checks { display:flex; flex-wrap:wrap; gap:.5rem 1rem; padding:.4rem 0; }
.data-crud__checks label { display:flex; align-items:center; gap:.4rem; font-weight:400; }
.data-crud__checks input { width:auto; }
.data-crud__actions { display:flex; flex-wrap:wrap; gap:.5rem; margin-top:.8rem; }
.data-crud button { border:1px solid var(--color-border-strong,#cbd5e1); border-radius:var(--radius-sm,.25rem); padding:.55rem .8rem; background:var(--color-surface-raised,#fff); color:var(--color-text-primary,#0f172a); cursor:pointer; font:inherit; }
.data-crud button[type=submit],.data-crud .primary { background:var(--color-brand-primary,#2563eb); border-color:var(--color-brand-primary,#2563eb); color:white; }
.data-crud__muted { color:var(--color-text-secondary,#475569); }
.data-crud__status { min-height:1.4em; }
.data-crud__records { display:grid; gap:.75rem; }
.data-crud__record h3 { margin:.1rem 0 .4rem; }
.data-crud__record p { margin:.3rem 0; overflow-wrap:anywhere; }
.data-crud__record small { color:var(--color-text-secondary,#475569); }
.data-crud__heading { display:flex; align-items:center; justify-content:space-between; gap:.7rem; flex-wrap:wrap; }
`;
const style = document.createElement("style"); style.textContent = css; document.head.append(style);

const escapeHtml = value => String(value ?? "").replace(/[&<>"']/g, ch => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
const slugify = value => String(value ?? "").trim().toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"");
let currentUser = null;
let activeStage = null;

function el(tag, attrs={}, html="") {
  const node=document.createElement(tag);
  Object.entries(attrs).forEach(([k,v])=>k==="class" ? node.className=v : node.setAttribute(k,v));
  if(html) node.innerHTML=html;
  return node;
}
function statusNode(root) {
  const s=el("p",{class:"data-crud__status","role":"status"});
  root.append(s); return s;
}
async function refreshUser() {
  const {data:{session}}=await supabase.auth.getSession();
  currentUser=session?.user||null;
}
function authPanel(root, rerender) {
  const box=el("section",{class:"data-crud__auth"});
  const heading=el("div",{class:"data-crud__heading"});
  heading.append(el("strong",{},"Supabase account"));
  const state=el("span",{class:"data-crud__muted"},currentUser ? escapeHtml(currentUser.email) : "Sign in to create, edit or delete records.");
  heading.append(state); box.append(heading);
  if(currentUser) {
    const out=el("button",{},"Sign out");
    out.addEventListener("click",async()=>{await supabase.auth.signOut();await refreshUser();rerender();});
    box.append(out);
  } else {
    const form=el("form",{class:"data-crud__form-grid"});
    form.innerHTML='<label>Email<input name="email" type="email" autocomplete="email" required></label><label>Password<input name="password" type="password" autocomplete="current-password" minlength="6" required></label>';
    const actions=el("div",{class:"data-crud__actions"});
    const signIn=el("button",{type:"submit",class:"primary"},"Sign in");
    const signUp=el("button",{type:"button"},"Create account");
    actions.append(signIn,signUp); box.append(form,actions);
    const s=statusNode(box);
    form.addEventListener("submit",async e=>{e.preventDefault();const fd=new FormData(form);const {error}=await supabase.auth.signInWithPassword({email:fd.get("email"),password:fd.get("password")});s.textContent=error?.message||"Signed in.";await refreshUser();rerender();});
    signUp.addEventListener("click",async()=>{const fd=new FormData(form);const {error}=await supabase.auth.signUp({email:fd.get("email"),password:fd.get("password")});s.textContent=error?.message||( "Account created. If email confirmation is enabled, confirm your email before signing in.");});
  }
  root.append(box);
}
function field(label,name,type="text",value="") {
  const wrap=el("label",{},escapeHtml(label));
  let input;
  if(type==="textarea") input=el("textarea",{name}); else input=el("input",{name,type});
  input.value=value??""; wrap.append(input); return wrap;
}
async function readLookups() {
  const [regions,roles]=await Promise.all([
    supabase.from("regions").select("id,name").order("name"),
    supabase.from("roles").select("id,name").order("name")
  ]);
  if(regions.error) throw regions.error;
  if(roles.error) throw roles.error;
  return {regions:regions.data||[],roles:roles.data||[]};
}
function checkField(label,name,items,selected=[]) {
  const box=el("fieldset"); box.style.border="0"; box.style.padding="0"; box.style.margin="0";
  const legend=el("legend",{},escapeHtml(label)); box.append(legend);
  const checks=el("div",{class:"data-crud__checks"});
  items.forEach(item=>{
    const l=el("label");
    const input=el("input",{type:"checkbox",name,value:item.id});
    input.checked=selected.includes(item.id);
    l.append(input,document.createTextNode(item.name)); checks.append(l);
  });
  box.append(checks); return box;
}
function selectedIds(form,name) {
  return [...form.querySelectorAll('input[name="'+name+'"]:checked')].map(n=>n.value);
}
async function relationNames(joinTable,foreignKey,ids,lookupTable) {
  if(!ids?.length) return [];
  const {data,error}=await supabase.from(joinTable).select(lookupTable+"(name)").in(foreignKey,ids);
  if(error) throw error;
  return (data||[]).map(row=>row[lookupTable]?.name).filter(Boolean);
}
async function loadServices() {
  const {data,error}=await supabase.from("services").select("id,name,description,slug,service_regions(region_id),service_roles(role_id)").order("created_at",{ascending:false});
  if(error) throw error;
  return Promise.all((data||[]).map(async row=>{
    const regionIds=(row.service_regions||[]).map(x=>x.region_id);
    const roleIds=(row.service_roles||[]).map(x=>x.role_id);
    const [regions,roles]=await Promise.all([
      regionIds.length?supabase.from("regions").select("name").in("id",regionIds):{data:[]},
      roleIds.length?supabase.from("roles").select("name").in("id",roleIds):{data:[]}
    ]);
    return {...row,regions:(regions.data||[]).map(x=>x.name),roles:(roles.data||[]).map(x=>x.name),regionIds,roleIds};
  }));
}
async function replaceRelations(serviceId,regions,roles) {
  const del=await Promise.all([
    supabase.from("service_regions").delete().eq("service_id",serviceId),
    supabase.from("service_roles").delete().eq("service_id",serviceId)
  ]);
  if(del.some(x=>x.error)) throw del.find(x=>x.error).error;
  const inserts=[];
  if(regions.length) inserts.push(supabase.from("service_regions").insert(regions.map(region_id=>({service_id:serviceId,region_id}))));
  if(roles.length) inserts.push(supabase.from("service_roles").insert(roles.map(role_id=>({service_id:serviceId,role_id}))));
  const results=await Promise.all(inserts);
  const failure=results.find(x=>x.error); if(failure) throw failure.error;
}
async function renderServiceAdmin(stage) {
  const root=el("div",{class:"data-crud"});
  const title=el("h2",{},"Service records");
  root.append(title);
  const status=statusNode(root);
  const lookup=await readLookups();
  if(currentUser) {
    const form=el("form",{class:"data-crud__form"});
    form.innerHTML='<div class="data-crud__form-grid"></div><div class="data-crud__actions"><button class="primary" type="submit">Create Service</button><button type="reset">Clear</button></div>';
    const grid=form.querySelector(".data-crud__form-grid");
    grid.append(field("Name","name"),field("Slug","slug"),field("Description","description","textarea"),checkField("Region","regions",lookup.regions),checkField("Role","roles",lookup.roles));
    const name=form.elements.name,slug=form.elements.slug;
    name.addEventListener("input",()=>{if(!slug.dataset.manual)slug.value=slugify(name.value);});
    slug.addEventListener("input",()=>{slug.dataset.manual="1";slug.value=slugify(slug.value);});
    form.addEventListener("reset",()=>{delete slug.dataset.manual;});
    form.addEventListener("submit",async e=>{
      e.preventDefault();status.textContent="Saving…";
      const values={name:name.value.trim(),slug:slugify(slug.value),description:form.elements.description.value.trim()};
      if(!values.name||!values.slug){status.textContent="Name and Slug are required.";return;}
      try{
        const {data,error}=await supabase.from("services").insert(values).select("id").single();if(error)throw error;
        await replaceRelations(data.id,selectedIds(form,"regions"),selectedIds(form,"roles"));
        status.textContent="Service created in Supabase.";await renderServiceAdmin(stage);
      }catch(err){status.textContent=err.message;}
    });
    root.append(form);
  } else {
    root.append(el("p",{class:"data-crud__muted"},"Sign in to create, update or delete services. Public visitors can read service records."));
  }
  const list=el("div",{class:"data-crud__records"});
  const records=await loadServices();
  records.forEach(record=>{
    const card=el("article",{class:"data-crud__record"});
    card.append(el("h3",{},escapeHtml(record.name)));
    card.append(el("p",{},escapeHtml(record.description)));
    card.append(el("small",{},"Slug: "+escapeHtml(record.slug)+" · Regions: "+escapeHtml(record.regions.join(", ")||"—")+" · Roles: "+escapeHtml(record.roles.join(", ")||"—")));
    if(currentUser){
      const actions=el("div",{class:"data-crud__actions"});
      const edit=el("button",{},"Edit"),del=el("button",{},"Delete");
      edit.addEventListener("click",()=>editService(card,record,lookup,stage));
      del.addEventListener("click",async()=>{if(!confirm("Delete this service record?"))return;const {error}=await supabase.from("services").delete().eq("id",record.id);if(error){status.textContent=error.message;return;}await renderServiceAdmin(stage);});
      actions.append(edit,del);card.append(actions);
    }
    list.append(card);
  });
  if(!records.length)list.append(el("p",{class:"data-crud__muted"},"No service records yet."));
  root.append(el("h2",{},"Saved services"),list);
  stage.replaceChildren(root);
}
async function editService(card,record,lookup,stage) {
  const form=el("form",{class:"data-crud__form"});
  form.innerHTML='<div class="data-crud__form-grid"></div><div class="data-crud__actions"><button class="primary" type="submit">Save changes</button><button type="button" data-cancel>Cancel</button></div>';
  const grid=form.querySelector(".data-crud__form-grid");
  grid.append(field("Name","name", "text",record.name),field("Slug","slug","text",record.slug),field("Description","description","textarea",record.description),checkField("Region","regions",lookup.regions,record.regionIds),checkField("Role","roles",lookup.roles,record.roleIds));
  form.addEventListener("submit",async e=>{e.preventDefault();const {error}=await supabase.from("services").update({name:form.elements.name.value.trim(),slug:slugify(form.elements.slug.value),description:form.elements.description.value.trim()}).eq("id",record.id);if(error){alert(error.message);return;}try{await replaceRelations(record.id,selectedIds(form,"regions"),selectedIds(form,"roles"));await renderServiceAdmin(stage);}catch(err){alert(err.message);}});
  form.querySelector("[data-cancel]").addEventListener("click",()=>renderServiceAdmin(stage));
  card.replaceChildren(form);
}
async function renderSimpleCrud(stage,table,title,extraField) {
  const root=el("div",{class:"data-crud"});root.append(el("h2",{},title));
  const status=statusNode(root);
  if(currentUser){
    const form=el("form",{class:"data-crud__form"});
    form.innerHTML='<div class="data-crud__form-grid"></div><div class="data-crud__actions"><button class="primary" type="submit">Create '+escapeHtml(title.replace(/ records$/,"").replace(/s$/,""))+'</button></div>';
    const grid=form.querySelector(".data-crud__form-grid");
    grid.append(field("Name","name"),field("Description","description","textarea"));
    if(extraField)grid.append(field("Assigned Permission (comma-separated)","assigned_permissions","text"));
    form.addEventListener("submit",async e=>{e.preventDefault();const value={name:form.elements.name.value.trim(),description:form.elements.description.value.trim()};if(extraField)value.assigned_permissions=form.elements.assigned_permissions.value.split(",").map(x=>x.trim()).filter(Boolean);const {error}=await supabase.from(table).insert(value);if(error){status.textContent=error.message;return;}await renderSimpleCrud(stage,table,title,extraField);});
    root.append(form);
  } else root.append(el("p",{class:"data-crud__muted"},"Sign in to create, update or delete records."));
  const list=el("div",{class:"data-crud__records"});
  const {data,error}=await supabase.from(table).select("*").order("name");
  if(error)throw error;
  (data||[]).forEach(row=>{
    const card=el("article",{class:"data-crud__record"});
    card.append(el("h3",{},escapeHtml(row.name)),el("p",{},escapeHtml(row.description)));
    if(extraField)card.append(el("small",{},"Assigned Permission: "+escapeHtml((row.assigned_permissions||[]).join(", ")||"—")));
    if(currentUser){
      const actions=el("div",{class:"data-crud__actions"});
      const edit=el("button",{},"Edit"),del=el("button",{},"Delete");
      edit.addEventListener("click",()=>{const form=el("form",{class:"data-crud__form"});form.append(field("Name","name","text",row.name),field("Description","description","textarea",row.description));if(extraField)form.append(field("Assigned Permission (comma-separated)","assigned_permissions","text",(row.assigned_permissions||[]).join(", ")));const save=el("button",{type:"submit",class:"primary"},"Save changes");form.append(save);form.addEventListener("submit",async e=>{e.preventDefault();const value={name:form.elements.name.value.trim(),description:form.elements.description.value.trim()};if(extraField)value.assigned_permissions=form.elements.assigned_permissions.value.split(",").map(x=>x.trim()).filter(Boolean);const {error}=await supabase.from(table).update(value).eq("id",row.id);if(error){status.textContent=error.message;return;}await renderSimpleCrud(stage,table,title,extraField);});card.replaceChildren(form);});
      del.addEventListener("click",async()=>{if(!confirm("Delete this record?"))return;const {error}=await supabase.from(table).delete().eq("id",row.id);if(error){status.textContent=error.message;return;}await renderSimpleCrud(stage,table,title,extraField);});
      actions.append(edit,del);card.append(actions);
    }
    list.append(card);
  });
  if(!data?.length)list.append(el("p",{class:"data-crud__muted"},"No records yet."));
  root.append(el("h2",{},"Saved records"),list);stage.replaceChildren(root);
}
async function renderPublicServices(stage) {
  const root=el("div",{class:"data-crud"});root.append(el("h2",{},"Services"));
  const {data,error}=await supabase.from("services").select("id,name,description,slug").order("name");
  if(error)throw error;
  const list=el("div",{class:"data-crud__records"});
  (data||[]).forEach(row=>{const card=el("article",{class:"data-crud__record"});card.append(el("h3",{},escapeHtml(row.name)),el("p",{},escapeHtml(row.description)),el("small",{},"Slug: "+escapeHtml(row.slug)));list.append(card);});
  if(!data?.length)list.append(el("p",{class:"data-crud__muted"},"No services have been published yet."));
  root.append(list);stage.replaceChildren(root);
}
async function renderStage() {
  const stage=document.querySelector("#body-shell .view-stage"); if(!stage)return;
  const route=stage.dataset.route;
  if(!["content/service","home/service","administration/role","preferences/region"].includes(route))return;
  activeStage=stage;
  await refreshUser();
  authPanel; // Auth panel is rendered within the relevant CRUD views below.
  try {
    if(route==="content/service")await renderServiceAdmin(stage);
    else if(route==="home/service")await renderPublicServices(stage);
    else if(route==="administration/role")await renderSimpleCrud(stage,"roles","Role records",true);
    else if(route==="preferences/region")await renderSimpleCrud(stage,"regions","Region records",false);
  } catch(error) {
    stage.replaceChildren(el("p",{class:"data-crud__status","role":"alert"},"Supabase error: "+escapeHtml(error.message)));
  }
  const root=stage.firstElementChild;
  if(root && route!=="home/service") {
    const auth=el("div",{class:"data-crud"});
    authPanel(auth,()=>renderStage());
    root.prepend(auth);
  }
}
document.addEventListener("3btechhub:view-rendered",renderStage);
supabase.auth.onAuthStateChange(()=>{if(activeStage)renderStage();});
renderStage();
