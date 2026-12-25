import ManagementPanel from "../components/Management-Panel.jsx";
import { PAGES, VIEW_RECORDS } from "../data/Pages.js";
const targets=[...PAGES.map(p=>({value:p.url.replace(/^#/,""),label:p.name})),...VIEW_RECORDS.map(v=>({value:v.path,label:v.name}))];
export default function Navigation() {
  return <ManagementPanel title="Navigation" description="Manage navigation entries, destinations, visibility, and role or region conditions." storageKey="navigation-items" fields={[
    {name:"name",label:"Navigation Label",required:true},{name:"destination",label:"Destination",type:"select",options:targets},{name:"visibility",label:"Visibility",type:"select",options:["Visible","Hidden"]},{name:"roles",label:"Allowed Roles (comma-separated)"},{name:"regions",label:"Allowed Regions (comma-separated)"},{name:"order",label:"Display Order",type:"number"}
  ]} />;
}