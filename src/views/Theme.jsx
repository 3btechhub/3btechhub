import ManagementPanel from "../components/Management-Panel.jsx";
const themes=[
{id:"classic",name:"Classic",description:"Permanent baseline theme. This theme cannot be deleted."},
{id:"modern",name:"Modern",description:"Refined presentation based on the Classic foundation."},
{id:"future",name:"Future",description:"Advanced presentation profile based on Modern."}
];
export default function Theme() {
  return <ManagementPanel title="Themes" description="Manage theme profiles. Classic is permanent and cannot be deleted. Selecting a theme is separate from deleting a profile." storageKey="themes" initialRecords={themes} immutableNames={["Classic"]} fields={[
    {name:"name",label:"Theme Name",required:true},{name:"description",label:"Theme Description",type:"textarea"},{name:"status",label:"Status",type:"select",options:["Available","Draft"]}
  ]} />;
}