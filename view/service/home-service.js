import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { createDisplayCard } from "../../component/display-card/display-card.js";

const supabase=createClient("https://sburxeuxkrilbfppxylm.supabase.co","sb_publishable_lqGGahZ0ST267jqsI3Zelg_477szac");
const node=(tag,className,text)=>{const e=document.createElement(tag);if(className)e.className=className;if(text!==undefined)e.textContent=String(text);return e;};

async function render() {
  const stage=document.querySelector("#body-shell .view-stage");
  if(!stage || stage.dataset.route!=="home/service")return;
  const root=node("div","data-crud");
  root.append(node("h2","","Services"));
  try {
    const {data,error}=await supabase.from("service").select("id,name,description,slug,region,role").order("name");
    if(error)throw error;
    const list=node("div","service-list");
    (data||[]).forEach(record=>{
      list.append(createDisplayCard({
        title:record.name,
        content:record.description,
        fields:[
          {label:"Slug",value:record.slug},
          {label:"Region",value:record.region||[]},
          {label:"Role",value:record.role||[]}
        ]
      }));
    });
    if(!data?.length)list.append(node("p","data-crud__muted","No services have been published yet."));
    root.append(list);
  } catch(error) {
    root.append(node("p","data-crud__status","Supabase error: "+(error?.message||String(error))));
  }
  stage.replaceChildren(root);
}
document.addEventListener("3btechhub:view-rendered",render);
render();
