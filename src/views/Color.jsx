import { useEffect, useState } from "react";
import ManagementPanel from "../components/Management-Panel.jsx";
const defaults=[
{name:"Page background",key:"--app-background",value:"#f2f4f7"},
{name:"Surface",key:"--surface-color",value:"#ffffff"},
{name:"Primary text",key:"--text-color",value:"#172033"},
{name:"Border",key:"--border-color",value:"#cbd5e1"},
{name:"Muted text",key:"--muted-color",value:"#64748b"}
];
export default function Color() {
  const [values,setValues]=useState(()=>{try{return JSON.parse(localStorage.getItem("3btechhub:color-tokens")||"null")||defaults}catch{return defaults}});
  useEffect(()=>{values.forEach(item=>document.documentElement.style.setProperty(item.key,item.value));},[values]);
  function save(next){setValues(next);localStorage.setItem("3btechhub:color-tokens",JSON.stringify(next));}
  function restore(){save(defaults);}
  return <main><ManagementPanel title="Color Variables" description="Edit the application's day and night color tokens. Saved values are applied as CSS custom properties in this browser." storageKey="color-variables" initialRecords={values} fields={[
    {name:"name",label:"Color Name",required:true},{name:"key",label:"CSS Variable",required:true},{name:"value",label:"Color Value",required:true}
  ]} /><section style={{padding:20}}><button type="button" onClick={restore}>Restore Default Colors</button></section></main>;
}